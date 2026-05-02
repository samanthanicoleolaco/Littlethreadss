<?php

namespace App\Services;

class PaymentGatewayService
{
    public function markCashOnDelivery(): array
    {
        return [
            'status' => 'unpaid',
            'reference' => null,
        ];
    }

    public function recordGCash(string $reference): array
    {
        return [
            'status' => 'pending',
            'reference' => $reference,
        ];
    }
}
