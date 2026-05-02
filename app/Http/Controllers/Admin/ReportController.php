<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Order;
use App\Models\OrderItem;

class ReportController extends Controller
{
    public function index()
    {
        $totalSales = Order::where('status', 'Delivered')->sum('total');

        $mostPurchased = OrderItem::select('book_id')
            ->selectRaw('SUM(quantity) as total_quantity')
            ->groupBy('book_id')
            ->orderByDesc('total_quantity')
            ->with('book')
            ->limit(5)
            ->get();

        $lowStock = Book::where('stock_quantity', '<=', 5)
            ->orderBy('stock_quantity')
            ->limit(10)
            ->get();

        $statusSummary = Order::select('status')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('status')
            ->get();

        return view('admin.reports.index', [
            'totalSales' => $totalSales,
            'mostPurchased' => $mostPurchased,
            'lowStock' => $lowStock,
            'statusSummary' => $statusSummary,
        ]);
    }
}
