<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\Request;

class BookController extends Controller
{
    public function index()
    {
        $books = Book::orderBy('created_at', 'desc')->paginate(20);

        return view('admin.books.index', ['books' => $books]);
    }

    public function create()
    {
        return view('admin.books.create');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'image_path' => ['nullable', 'string', 'max:255'],
            'age_group_category' => ['required', 'string', 'max:100'],
            'genre' => ['required', 'string', 'max:100'],
            'learning_category' => ['required', 'string', 'max:100'],
        ]);

        Book::create($data);

        return redirect()->route('admin.books.index')->with('status', 'Book created.');
    }

    public function edit(Book $book)
    {
        return view('admin.books.edit', ['book' => $book]);
    }

    public function update(Request $request, Book $book)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'image_path' => ['nullable', 'string', 'max:255'],
            'age_group_category' => ['required', 'string', 'max:100'],
            'genre' => ['required', 'string', 'max:100'],
            'learning_category' => ['required', 'string', 'max:100'],
        ]);

        $book->update($data);

        return redirect()->route('admin.books.index')->with('status', 'Book updated.');
    }

    public function destroy(Book $book)
    {
        $book->delete();

        return back()->with('status', 'Book deleted.');
    }
}
