<?php

namespace Database\Seeders;

use App\Models\Book;
use Illuminate\Database\Seeder;

class BookSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $books = [
            [
                'title' => 'The Little Star That Could',
                'author' => 'Maya Santos',
                'description' => 'A gentle story about a young star learning to shine by helping others.',
                'price' => 199.00,
                'stock_quantity' => 25,
                'image_path' => null,
                'age_group_category' => '0-3',
                'genre' => 'Bedtime Stories',
                'learning_category' => 'Emotions',
            ],
            [
                'title' => 'Numbers on the Farm',
                'author' => 'Leo Rivera',
                'description' => 'Count animals, tools, and treats in a lively farm adventure for early learners.',
                'price' => 179.00,
                'stock_quantity' => 30,
                'image_path' => null,
                'age_group_category' => '4-6',
                'genre' => 'Educational',
                'learning_category' => 'Math',
            ],
            [
                'title' => 'Forest Friends Explorer',
                'author' => 'Ana Cruz',
                'description' => 'Join a group of friends as they discover trees, birds, and hidden forest wonders.',
                'price' => 249.00,
                'stock_quantity' => 20,
                'image_path' => null,
                'age_group_category' => '4-6',
                'genre' => 'Nature',
                'learning_category' => 'Science',
            ],
            [
                'title' => 'The Lost Rainbow Map',
                'author' => 'Carlos Dela Vega',
                'description' => 'An adventure story where clues, courage, and teamwork lead the way home.',
                'price' => 299.00,
                'stock_quantity' => 18,
                'image_path' => null,
                'age_group_category' => '7-9',
                'genre' => 'Adventure',
                'learning_category' => 'Imagination',
            ],
            [
                'title' => 'Moonlight Garden',
                'author' => 'Rina Flores',
                'description' => 'A cozy bedtime tale about planting, patience, and the magic of a nighttime garden.',
                'price' => 229.00,
                'stock_quantity' => 22,
                'image_path' => null,
                'age_group_category' => '4-6',
                'genre' => 'Bedtime Stories',
                'learning_category' => 'Reading',
            ],
            [
                'title' => 'Brave Little Builders',
                'author' => 'Nico Herrera',
                'description' => 'A colorful book about planning, building, and solving problems together.',
                'price' => 279.00,
                'stock_quantity' => 16,
                'image_path' => null,
                'age_group_category' => '7-9',
                'genre' => 'Educational',
                'learning_category' => 'Reading',
            ],
        ];

        foreach ($books as $book) {
            Book::updateOrCreate(
                ['title' => $book['title'], 'author' => $book['author']],
                $book
            );
        }
    }
}