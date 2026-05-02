<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()->favorites()->with('book')->latest()->paginate(12);

        return view('favorites.index', ['favorites' => $favorites]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'book_id' => ['required', 'exists:books,id'],
        ]);

        $request->user()->favorites()->firstOrCreate([
            'book_id' => $data['book_id'],
        ]);

        return back()->with('status', 'Book added to favorites.');
    }

    public function destroy(Request $request, Book $book)
    {
        $request->user()->favorites()->where('book_id', $book->id)->delete();

        return back()->with('status', 'Book removed from favorites.');
    }
}
