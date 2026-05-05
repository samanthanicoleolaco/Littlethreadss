<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BookController extends Controller
{
    public function index(Request $request)
    {
        $query = Book::query();

        if ($request->boolean('archived_only')) {
            $query->onlyTrashed();
        }

        if ($request->filled('q')) {
            $search = $request->input('q');
            $query->where(function ($builder) use ($search) {
                $builder->where('title', 'like', '%'.$search.'%')
                    ->orWhere('author', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%');
            });
        }

        $query->when($request->filled('genre'), function ($builder) use ($request) {
            $builder->where('genre', $request->input('genre'));
        });

        return response()->json($query->orderBy('created_at', 'desc')->paginate(100));
    }

    public function show($id)
    {
        $book = Book::withTrashed()->findOrFail($id);
        return response()->json($book);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'author' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock_quantity' => 'required|integer|min:0',
            'genre' => 'nullable|string|max:100',
            'age_group_category' => 'required|string|in:0-3,4-6,7-9,10-12',
            'learning_category' => 'required|string|in:Reading,Math,Science,Imagination,Emotions',
            'image_url' => 'nullable|string',
            'image_file' => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('books', 'public');
            $validated['image_path'] = '/storage/' . $path;
        } elseif ($request->filled('image_url')) {
            $validated['image_path'] = $request->input('image_url');
        }

        unset($validated['image_url'], $validated['image_file']);

        $book = Book::create($validated);

        return response()->json([
            'message' => 'Book listed successfully!',
            'book' => $book
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $book = Book::withTrashed()->findOrFail($id);
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'author' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock_quantity' => 'required|integer|min:0',
            'genre' => 'nullable|string|max:100',
            'age_group_category' => 'required|string|in:0-3,4-6,7-9,10-12',
            'learning_category' => 'required|string|in:Reading,Math,Science,Imagination,Emotions',
            'image_url' => 'nullable|string',
            'image_file' => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('image_file')) {
            if ($book->image_path && strpos($book->image_path, '/storage/') === 0) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $book->image_path));
            }
            $path = $request->file('image_file')->store('books', 'public');
            $validated['image_path'] = '/storage/' . $path;
        } elseif ($request->filled('image_url')) {
            $validated['image_path'] = $request->input('image_url');
        }

        unset($validated['image_url'], $validated['image_file']);

        $book->update($validated);

        return response()->json([
            'message' => 'Book updated successfully!',
            'book' => $book
        ]);
    }

    public function destroy($id)
    {
        $book = Book::findOrFail($id);
        $book->delete();
        return response()->json([
            'message' => 'Book archived successfully!'
        ]);
    }

    public function restore($id)
    {
        $book = Book::onlyTrashed()->findOrFail($id);
        $book->restore();
        return response()->json([
            'message' => 'Book restored successfully!',
            'book' => $book
        ]);
    }

    public function forceDelete($id)
    {
        $book = Book::withTrashed()->findOrFail($id);
        if ($book->image_path && strpos($book->image_path, '/storage/') === 0) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $book->image_path));
        }
        $book->forceDelete();
        return response()->json([
            'message' => 'Book permanently deleted!'
        ]);
    }
}
