<?php

namespace App\Http\Controllers;

use App\Models\DeliveryInfo;
use App\Models\Order;
use App\Notifications\OrderPlaced;
use App\Services\PaymentGatewayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CheckoutController extends Controller
{
    public function index(Request $request)
    {
        $cart = $request->user()->cart()->with('items.book')->first();

        return view('checkout.index', [
            'cart' => $cart,
            'user' => $request->user(),
        ]);
    }

    public function store(Request $request, PaymentGatewayService $paymentGateway)
    {
        $user = $request->user();
        $cart = $user->cart()->with('items.book')->first();

        if (!$cart || $cart->items->isEmpty()) {
            return back()->withErrors(['cart' => 'Your cart is empty.']);
        }

        $data = $request->validate([
            'payment_method' => ['required', 'in:cod,gcash'],
            'full_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'address' => ['required', 'string', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $payment = $data['payment_method'] === 'cod'
            ? $paymentGateway->markCashOnDelivery()
            : $paymentGateway->recordGCash('PENDING');

        $order = DB::transaction(function () use ($cart, $user, $data, $payment) {
            $subtotal = $cart->items->sum(function ($item) {
                return $item->quantity * $item->book->price;
            });

            $order = Order::create([
                'user_id' => $user->id,
                'status' => 'Order Confirmed',
                'payment_method' => $data['payment_method'],
                'payment_status' => $payment['status'],
                'subtotal' => $subtotal,
                'shipping_fee' => 0,
                'total' => $subtotal,
                'placed_at' => now(),
            ]);

            foreach ($cart->items as $item) {
                $book = $item->book;
                if ($item->quantity > $book->stock_quantity) {
                    throw new \RuntimeException('Insufficient stock for '.$book->title);
                }

                $order->items()->create([
                    'book_id' => $book->id,
                    'quantity' => $item->quantity,
                    'unit_price' => $book->price,
                    'total_price' => $item->quantity * $book->price,
                ]);

                $book->decrement('stock_quantity', $item->quantity);
            }

            DeliveryInfo::create([
                'order_id' => $order->id,
                'full_name' => $data['full_name'],
                'phone' => $data['phone'],
                'address' => $data['address'],
                'notes' => $data['notes'] ?? null,
            ]);

            $order->trackingUpdates()->create([
                'status' => 'Order Confirmed',
                'location_name' => 'LittleReads Warehouse',
                'tracked_at' => now(),
            ]);

            $cart->items()->delete();

            return $order;
        });

        $user->notify(new OrderPlaced($order));

        return redirect()->route('orders.show', $order);
    }
}
