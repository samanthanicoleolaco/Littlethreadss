<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\CartItem;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function show(Request $request)
    {
        $cart = $request->user()->cart()->with('items.book')->first();

        return response()->json($cart);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'book_id' => ['required', 'exists:books,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        $book = Book::findOrFail($data['book_id']);
        $cart = $request->user()->cart;

        $item = $cart->items()->where('book_id', $book->id)->first();
        $newQuantity = $data['quantity'] + ($item ? $item->quantity : 0);

        if ($newQuantity > 100) {
            return response()->json(['message' => 'Maximum quantity per book is 100.'], 422);
        }

        if ($newQuantity > $book->stock_quantity) {
            return response()->json(['message' => 'Requested quantity exceeds available stock.'], 422);
        }

        if ($item) {
            $item->update(['quantity' => $newQuantity]);
        } else {
            $cart->items()->create([
                'book_id' => $book->id,
                'quantity' => $data['quantity'],
            ]);
        }

        return response()->json(['message' => 'Cart updated.']);
    }

    public function update(Request $request, CartItem $cartItem)
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        $book = $cartItem->book;

        if ($data['quantity'] > $book->stock_quantity) {
            return response()->json(['message' => 'Requested quantity exceeds available stock.'], 422);
        }

        $cartItem->update(['quantity' => $data['quantity']]);

        return response()->json(['message' => 'Cart item updated.']);
    }

    public function destroy(CartItem $cartItem)
    {
        $cartItem->delete();

        return response()->json(['message' => 'Cart item removed.']);
    }

    public function clear(Request $request)
    {
        $cart = $request->user()->cart;

        if ($cart) {
            $cart->items()->delete();
        }

        return response()->json(['message' => 'Cart cleared.']);
    }
}
