<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HomeController extends Controller
{
    public function index()
    {
        return view('welcome');
    }

    public function data()
    {
        $featured = Book::latest()->take(6)->get();
        
        $categories = [
            'age_groups' => Book::distinct()->pluck('age_group_category'),
            'genres' => Book::distinct()->pluck('genre'),
            'learning' => Book::distinct()->pluck('learning_category'),
        ];

        $sections = [
            [
                'title' => 'Top Adventures',
                'subtitle' => 'Our most loved stories this week.',
                'books' => Book::where('genre', 'Adventure')->take(4)->get(),
            ],
            [
                'title' => 'Early Learning',
                'subtitle' => 'Perfect for the little ones starting their journey.',
                'books' => Book::where('age_group_category', '0-3 years')->take(4)->get(),
            ],
        ];

        return response()->json([
            'user' => Auth::user(),
            'featured' => $featured,
            'categories' => $categories,
            'sections' => $sections,
        ]);
    }
}
