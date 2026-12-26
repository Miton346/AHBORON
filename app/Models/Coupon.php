<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'code', 'type', 'value', 'min_order_amount', 'usage_limit', 'times_used', 'starts_at', 'expires_at', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'decimal:2',
            'min_order_amount' => 'decimal:2',
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    /** A coupon is usable only when it is active, within its date window, and under its usage limit. */
    public function isUsableFor(float $subtotal): bool
    {
        $now = now();

        return $this->is_active
            && ($this->starts_at === null || $this->starts_at <= $now)
            && ($this->expires_at === null || $this->expires_at >= $now)
            && ($this->usage_limit === null || $this->times_used < $this->usage_limit)
            && $subtotal >= (float) $this->min_order_amount;
    }
}
