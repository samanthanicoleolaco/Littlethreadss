<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\DeliveryInfo;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run()
    {
        $customer = User::where('role', 'customer')->first();
        if (!$customer) return;

        // Order 1: Samar (Catbalogan)
        $order1 = Order::create([
            'user_id' => $customer->id,
            'total' => 1250,
            'subtotal' => 1200,
            'shipping_fee' => 50,
            'status' => 'Shipped',
            'payment_method' => 'Cash on Delivery',
        ]);

        DeliveryInfo::create([
            'order_id' => $order1->id,
            'full_name' => 'Samantha Nicole Olaco',
            'phone' => '09123456789',
            'address' => 'Brgy. San Roque, Catbalogan City, Samar',
            'latitude' => 11.7770,
            'longitude' => 124.8810,
        ]);

        // Order 2: Tacloban
        $order2 = Order::create([
            'user_id' => $customer->id,
            'total' => 850,
            'subtotal' => 800,
            'shipping_fee' => 50,
            'status' => 'Confirmed',
            'payment_method' => 'GCash',
        ]);

        DeliveryInfo::create([
            'order_id' => $order2->id,
            'full_name' => 'Maria Clara',
            'phone' => '09129876543',
            'address' => 'Real St, Tacloban City, Leyte',
            'latitude' => 11.2415,
            'longitude' => 125.0047,
        ]);
    }
}
