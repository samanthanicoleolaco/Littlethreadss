<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\CartItem;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $cart = $request->user()->cart()->with('items.book')->first();

        return view('cart.index', ['cart' => $cart]);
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
            return back()->withErrors(['quantity' => 'Maximum quantity per book is 100.']);
        }

        if ($newQuantity > $book->stock_quantity) {
            return back()->withErrors(['quantity' => 'Requested quantity exceeds available stock.']);
        }

        if ($item) {
            $item->update(['quantity' => $newQuantity]);
        } else {
            $cart->items()->create([
                'book_id' => $book->id,
                'quantity' => $data['quantity'],
            ]);
        }

        return back()->with('status', 'Cart updated.');
    }

    public function update(Request $request, CartItem $cartItem)
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        $book = $cartItem->book;

        if ($data['quantity'] > $book->stock_quantity) {
            return back()->withErrors(['quantity' => 'Requested quantity exceeds available stock.']);
        }

        $cartItem->update(['quantity' => $data['quantity']]);

        return back()->with('status', 'Cart item updated.');
    }

    public function destroy(Request $request, CartItem $cartItem)
    {
        $cartItem->delete();

        return back()->with('status', 'Cart item removed.');
    }
}
