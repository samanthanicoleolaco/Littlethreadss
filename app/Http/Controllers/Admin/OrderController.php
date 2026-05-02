<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Notifications\OrderDelivered;
use App\Notifications\OrderOutForDelivery;
use App\Notifications\OrderPacked;
use App\Notifications\OrderShipped;
use App\Services\TrackingService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    private array $statusNotifications = [
        'Packed' => OrderPacked::class,
        'Shipped' => OrderShipped::class,
        'Out for Delivery' => OrderOutForDelivery::class,
        'Delivered' => OrderDelivered::class,
    ];

    public function index()
    {
        $orders = Order::with('user')->latest()->paginate(20);

        return view('admin.orders.index', ['orders' => $orders]);
    }

    public function show(Order $order)
    {
        $order->load(['items.book', 'trackingUpdates', 'deliveryInfo', 'user']);

        return view('admin.orders.show', ['order' => $order]);
    }

    public function updateStatus(Request $request, Order $order, TrackingService $trackingService)
    {
        $data = $request->validate([
            'status' => ['required', 'in:Order Confirmed,Packed,Shipped,In Transit,Out for Delivery,Delivered'],
            'location_name' => ['required', 'string', 'max:255'],
        ]);

        $trackingService->addStatus($order, $data['status'], $data['location_name']);

        if (isset($this->statusNotifications[$data['status']])) {
            $notification = $this->statusNotifications[$data['status']];
            $order->user->notify(new $notification($order));
        }

        return back()->with('status', 'Order status updated.');
    }
}
