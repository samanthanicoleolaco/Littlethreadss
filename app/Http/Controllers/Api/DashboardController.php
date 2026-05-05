<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Order;
use App\Models\User;
use App\Models\OrderItem;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $range = $request->input('range', 'week');
        $now = Carbon::now();
        
        $query = Order::query();
        $itemQuery = OrderItem::query();

        switch ($range) {
            case 'today':
                $query->whereDate('created_at', Carbon::today());
                $itemQuery->whereDate('order_items.created_at', Carbon::today());
                $chartRange = 1;
                $chartFormat = 'H:00';
                break;
            case 'month':
                $query->where('created_at', '>=', Carbon::now()->subDays(30));
                $itemQuery->where('order_items.created_at', '>=', Carbon::now()->subDays(30));
                $chartRange = 30;
                $chartFormat = 'M d';
                break;
            case 'year':
                $query->where('created_at', '>=', Carbon::now()->subYear());
                $itemQuery->where('order_items.created_at', '>=', Carbon::now()->subYear());
                $chartRange = 12;
                $chartFormat = 'M Y';
                break;
            case 'week':
            default:
                $query->where('created_at', '>=', Carbon::now()->subDays(7));
                $itemQuery->where('order_items.created_at', '>=', Carbon::now()->subDays(7));
                $chartRange = 7;
                $chartFormat = 'D';
                break;
        }

        $totalRevenue = $query->sum('total');
        $totalOrders = Order::count();
        $dailyOrders = Order::whereDate('created_at', Carbon::today())->count();
        $pendingShip = Order::whereIn('status', ['Pending', 'Order Confirmed', 'Confirmed', 'Packed', 'In Preparation', 'Shipped', 'In Transit'])->count();
        $lowStockCount = Book::where('stock_quantity', '<', 10)->count();

        // Analytical Reports Stats (filtered by range)
        $rangeRevenue = $totalRevenue;
        $unitsDispatched = (clone $itemQuery)
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->whereIn('orders.status', ['Out for Delivery', 'Delivered', 'Completed'])
            ->sum('order_items.quantity');
        $avgTicket = (clone $query)->count() > 0 ? (clone $query)->avg('total') : 0;
        
        $customersCount = User::where('role', 'customer')->count();
        $ltv = $customersCount > 0 ? (Order::sum('total') / $customersCount) : 0;
        $ltvRatio = $ltv > 0 ? number_format($ltv / 500, 1) : "0.0";

        // Category Performance (filtered)
        $categoryStats = $itemQuery->join('books', 'order_items.book_id', '=', 'books.id')
            ->select('books.genre', DB::raw('sum(order_items.quantity) as sales'), DB::raw('sum(order_items.total_price) as revenue'))
            ->groupBy('books.genre')
            ->orderByDesc('sales')
            ->get()
            ->map(function($item) {
                return [
                    'name' => $item->genre,
                    'sales' => (int)$item->sales,
                    'revenue' => (float)$item->revenue
                ];
            });

        // Inventory Status (Static, not range based)
        $inventoryStatus = Book::orderBy('stock_quantity', 'asc')
            ->limit(5)
            ->get()
            ->map(function($book) {
                return [
                    'id' => $book->id,
                    'title' => $book->title,
                    'stock' => (int)$book->stock_quantity,
                    'cover' => $book->image_path ?: 'https://via.placeholder.com/150x200?text=No+Cover'
                ];
            });

        // Dynamic Chart Data based on range
        $chartData = collect();
        if ($range === 'today') {
            for ($i = 0; $i < 24; $i++) {
                $hour = Carbon::today()->addHours($i);
                $chartData->push([
                    'day' => $hour->format('H:00'),
                    'revenue' => (float) Order::whereBetween('created_at', [$hour, (clone $hour)->addHour()])->sum('total')
                ]);
            }
        } elseif ($range === 'year') {
            for ($i = 11; $i >= 0; $i--) {
                $month = Carbon::now()->subMonths($i);
                $chartData->push([
                    'day' => $month->format('M'),
                    'revenue' => (float) Order::whereMonth('created_at', $month->month)->whereYear('created_at', $month->year)->sum('total')
                ]);
            }
        } else {
            for ($i = $chartRange - 1; $i >= 0; $i--) {
                $date = Carbon::today()->subDays($i);
                $chartData->push([
                    'day' => strtoupper($date->format($chartFormat)),
                    'revenue' => (float) Order::whereDate('created_at', $date)->sum('total')
                ]);
            }
        }

        return response()->json([
            'stats' => [
                'total_revenue' => [
                    'value' => Order::sum('total'), // Keep global total for dashboard
                    'change' => '+12.5%',
                ],
                'total_orders' => [
                    'value' => $totalOrders,
                    'change' => '+8.2%',
                ],
                'daily_orders' => [
                    'value' => $dailyOrders,
                    'change' => '+8.2%',
                ],
                'pending_ship' => [
                    'value' => $pendingShip,
                    'change' => '-2.1%',
                ],
                'low_stock' => [
                    'value' => $lowStockCount,
                    'change' => '+1',
                ],
            ],
            'reports' => [
                'monthly_profit' => $rangeRevenue, // This is now range profit
                'units_dispatched' => $unitsDispatched,
                'avg_ticket' => $avgTicket,
                'ltv_ratio' => $ltvRatio . "x",
                'categories' => $categoryStats,
            ],
            'inventory_status' => $inventoryStatus,
            'book_count' => Book::count(),
            'stock_units' => Book::sum('stock_quantity'),
            'weekly_revenue' => $chartData
        ]);
    }
}
