<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\TrackingService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = $request->user()->orders()->with(['items.book'])->latest()->get();
        return response()->json($orders);
    }

    public function adminIndex(Request $request)
    {
        $query = Order::with('user')->latest();
        
        if ($request->search) {
            $query->where('id', 'like', "%{$request->search}%")
                  ->orWhereHas('user', function($q) use ($request) {
                      $q->where('name', 'like', "%{$request->search}%");
                  });
        }
        
        if ($request->status && $request->status !== 'All') {
            $query->where('status', $request->status);
        }

        return response()->json($query->paginate(20));
    }

    public function updateStatus(Request $request, Order $order)
    {
        $request->validate(['status' => 'required|string']);

        $locationMap = [
            'Packed'           => 'LittleReads Warehouse, Quezon City',
            'Shipped'          => 'Sort Hub, Manila',
            'In Transit'       => 'Regional Hub, Makati',
            'Out for Delivery' => 'Local Rider, en route',
            'Delivered'        => 'Customer address',
        ];

        $location = $locationMap[$request->status] ?? 'LittleReads HQ';

        $tracking = app(TrackingService::class);
        $tracking->addStatus($order, $request->status, $location);

        return response()->json([
            'message' => 'Status updated successfully',
            'order' => $order->fresh(),
        ]);
    }

    public function show(Request $request, Order $order)
    {
        // Admin or the owner can see
        if ($request->user()->role !== 'admin' && $order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $order->load(['items.book', 'trackingUpdates' => function ($query) {
            $query->orderBy('tracked_at');
        }, 'deliveryInfo']);

        return response()->json($order);
    }
}
