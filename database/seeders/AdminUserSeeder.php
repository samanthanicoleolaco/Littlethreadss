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
        // Admin Account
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

        // Test Customer Account
        $customer = User::firstOrCreate(
            ['email' => 'customer@littlereads.test'],
            [
                'name' => 'John Doe',
                'password' => Hash::make('password'),
                'phone' => '09179876543',
                'address' => 'Manila, Philippines',
                'role' => 'customer',
                'email_verified_at' => now(),
                'phone_verified_at' => now(),
            ]
        );

        Cart::firstOrCreate(['user_id' => $customer->id]);
    }
}
