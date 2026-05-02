<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()->favorites()->with('book')->latest()->paginate(12);

        return response()->json($favorites);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'book_id' => ['required', 'exists:books,id'],
        ]);

        $request->user()->favorites()->firstOrCreate([
            'book_id' => $data['book_id'],
        ]);

        return response()->json(['message' => 'Book added to favorites.']);
    }

    public function destroy(Request $request, int $bookId)
    {
        $request->user()->favorites()->where('book_id', $bookId)->delete();

        return response()->json(['message' => 'Book removed from favorites.']);
    }
}
