<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    public const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];

    protected $fillable = [
        'order_number', 'user_id', 'customer_name', 'mobile', 'alt_mobile', 'email', 'district_id', 'upazila_id',
        'area', 'full_address', 'delivery_instructions', 'delivery_zone_id', 'subtotal', 'discount', 'coupon_code',
        'delivery_charge', 'total', 'payment_method', 'payment_status', 'status', 'courier_name', 'tracking_number',
        'ip_address', 'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'discount' => 'decimal:2',
            'delivery_charge' => 'decimal:2',
            'total' => 'decimal:2',
        ];
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function histories()
    {
        return $this->hasMany(OrderStatusHistory::class)->latest();
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function district()
    {
        return $this->belongsTo(District::class);
    }

    public function upazila()
    {
        return $this->belongsTo(Upazila::class);
    }

    public function deliveryZone()
    {
        return $this->belongsTo(DeliveryZone::class);
    }

    public function customer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
