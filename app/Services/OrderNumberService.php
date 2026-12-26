<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Str;

class OrderNumberService
{
    /** Format: AHB-YYYYMMDD-XXXXXX, e.g. AHB-20261226-7K3QZP. */
    public function generate(): string
    {
        do {
            $number = sprintf(
                '%s-%s-%s',
                config('shop.order_prefix'),
                now()->format('Ymd'),
                strtoupper(Str::random(6)),
            );
        } while (Order::where('order_number', $number)->exists());

        return $number;
    }
}
