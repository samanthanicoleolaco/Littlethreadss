<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;

class BookController extends Controller
{
    public function index(Request $request)
    {
        $query = Book::query();

        if ($request->filled('q')) {
            $search = $request->input('q');
            $query->where(function ($builder) use ($search) {
                $builder->where('title', 'like', '%'.$search.'%')
                    ->orWhere('author', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%');
            });
        }

        $query->when($request->filled('age_group_category'), function ($builder) use ($request) {
            $builder->where('age_group_category', $request->input('age_group_category'));
        });

        $query->when($request->filled('genre'), function ($builder) use ($request) {
            $builder->where('genre', $request->input('genre'));
        });

        $query->when($request->filled('learning_category'), function ($builder) use ($request) {
            $builder->where('learning_category', $request->input('learning_category'));
        });

        $books = $query->orderBy('created_at', 'desc')->paginate(12)->withQueryString();

        return view('books.index', ['books' => $books]);
    }

    public function show(Book $book)
    {
        return view('books.show', ['book' => $book]);
    }
}
