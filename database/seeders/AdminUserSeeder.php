<?php

namespace Database\Seeders;

use App\Models\Cart;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@littlereads.test'],
            [
                'name' => 'LittleReads Admin',
                'password' => Hash::make('password'),
                'phone' => '09171234567',
                'address' => 'LittleReads HQ',
                'role' => 'admin',
                'email_verified_at' => now(),
                'phone_verified_at' => now(),
            ]
        );

        Cart::firstOrCreate(['user_id' => $admin->id]);
    }
}
