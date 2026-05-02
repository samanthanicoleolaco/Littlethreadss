<?php

namespace Database\Seeders;

use App\Models\Book;
use Illuminate\Database\Seeder;

class BookSeeder extends Seeder
{
    public function run()
    {
        $books = [
            [
                'title' => 'The Starry Night Quest',
                'author' => 'Luna Moonlight',
                'description' => 'A magical journey through the constellations for brave young explorers.',
                'price' => 12.99,
                'stock_quantity' => 50,
                'age_group_category' => '4-7 years',
                'genre' => 'Adventure',
                'learning_category' => 'Science',
            ],
            [
                'title' => 'The Brave Little Seed',
                'author' => 'Oakley Green',
                'description' => 'Learn about the cycle of life and the power of patience.',
                'price' => 9.50,
                'stock_quantity' => 100,
                'age_group_category' => '0-3 years',
                'genre' => 'Nature',
                'learning_category' => 'Values',
            ],
            [
                'title' => 'Mystery of the Clockwork Cat',
                'author' => 'Silas Gears',
                'description' => 'A steampunk detective story for kids who love puzzles.',
                'price' => 14.00,
                'stock_quantity' => 30,
                'age_group_category' => '8-12 years',
                'genre' => 'Mystery',
                'learning_category' => 'Logic',
            ],
            [
                'title' => 'Colors of the Rain',
                'author' => 'Iris Rainbow',
                'description' => 'An interactive book about colors and light.',
                'price' => 11.25,
                'stock_quantity' => 75,
                'age_group_category' => '0-3 years',
                'genre' => 'Educational',
                'learning_category' => 'Arts',
            ],
            [
                'title' => 'The Coding Dragon',
                'author' => 'Binary Scale',
                'description' => 'Introduction to basic logic and coding concepts through a fun story.',
                'price' => 15.99,
                'stock_quantity' => 40,
                'age_group_category' => '4-7 years',
                'genre' => 'Science Fiction',
                'learning_category' => 'Science',
            ],
            [
                'title' => 'Friendly Giants',
                'author' => 'Barnaby Big',
                'description' => 'A story about kindness and how appearances can be deceiving.',
                'price' => 10.00,
                'stock_quantity' => 60,
                'age_group_category' => '4-7 years',
                'genre' => 'Adventure',
                'learning_category' => 'Values',
            ],
        ];

        foreach ($books as $book) {
            Book::updateOrCreate(['title' => $book['title']], $book);
        }
    }
}
