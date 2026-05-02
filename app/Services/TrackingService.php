<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderTracking;
use Illuminate\Support\Facades\DB;

class TrackingService
{
    public function addStatus(Order $order, string $status, string $locationName): OrderTracking
    {
        return DB::transaction(function () use ($order, $status, $locationName) {
            $order->update(['status' => $status]);

            return $order->trackingUpdates()->create([
                'status' => $status,
                'location_name' => $locationName,
                'tracked_at' => now(),
            ]);
        });
    }
}
