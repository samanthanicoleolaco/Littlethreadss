<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\DeliveryInfo;
use App\Models\Order;
use App\Notifications\OrderPlaced;
use App\Services\PaymentGatewayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request, PaymentGatewayService $paymentGateway)
    {
        $user = $request->user();
        $cart = $user->cart()->with('items.book')->first();

        $data = $request->validate([
            'payment_method' => ['required', 'in:cod,gcash'],
            'full_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'address' => ['required', 'string', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'items' => ['nullable', 'array', 'min:1'],
            'items.*.book_id' => ['required_with:items', 'exists:books,id'],
            'items.*.quantity' => ['required_with:items', 'integer', 'min:1', 'max:100'],
        ]);

        $hasSubmittedItems = !empty($data['items']);

        if ((!$cart || $cart->items->isEmpty()) && !$hasSubmittedItems) {
            return response()->json(['message' => 'Your cart is empty.'], 422);
        }

        $payment = $data['payment_method'] === 'cod'
            ? $paymentGateway->markCashOnDelivery()
            : $paymentGateway->recordGCash('PENDING');

        $order = DB::transaction(function () use ($cart, $user, $data, $payment) {
            $submittedItems = collect($data['items'] ?? $cart->items->map(function ($item) {
                return [
                    'book_id' => $item->book_id,
                    'quantity' => $item->quantity,
                ];
            })->all());

            $lineItems = $submittedItems
                ->groupBy('book_id')
                ->map(function ($items) {
                    return $items->sum('quantity');
                });

            $books = Book::whereIn('id', $lineItems->keys())
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = $lineItems->reduce(function ($total, $quantity, $bookId) use ($books) {
                $book = $books->get($bookId);

                if (!$book) {
                    throw ValidationException::withMessages([
                        'cart' => 'One of the books in your cart is no longer available.',
                    ]);
                }

                if ($quantity > $book->stock_quantity) {
                    throw ValidationException::withMessages([
                        'cart' => 'Insufficient stock for '.$book->title,
                    ]);
                }

                return $total + ($quantity * $book->price);
            }, 0);

            $shippingFee = $subtotal > 999 ? 0 : 30;

            $order = Order::create([
                'user_id' => $user->id,
                'status' => 'Pending',
                'payment_method' => $data['payment_method'],
                'payment_status' => $payment['status'],
                'subtotal' => $subtotal,
                'shipping_fee' => $shippingFee,
                'total' => $subtotal + $shippingFee,
                'placed_at' => now(),
            ]);

            foreach ($lineItems as $bookId => $quantity) {
                $book = $books->get($bookId);

                $order->items()->create([
                    'book_id' => $book->id,
                    'quantity' => $quantity,
                    'unit_price' => $book->price,
                    'total_price' => $quantity * $book->price,
                ]);

                $book->decrement('stock_quantity', $quantity);
            }

            DeliveryInfo::create([
                'order_id' => $order->id,
                'full_name' => $data['full_name'],
                'phone' => $data['phone'],
                'address' => $data['address'],
                'notes' => $data['notes'] ?? null,
                'latitude' => $data['latitude'],
                'longitude' => $data['longitude'],
            ]);

            $order->trackingUpdates()->create([
                'status' => 'Pending',
                'location_name' => 'LittleReads Warehouse',
                'tracked_at' => now(),
            ]);

            if ($cart) {
                $cart->items()->delete();
            }

            return $order;
        });

        $user->notify(new OrderPlaced($order));

        return response()->json(['message' => 'Order placed.', 'order_id' => $order->id], 201);
    }
}
