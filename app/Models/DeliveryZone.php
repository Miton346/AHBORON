<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryZone extends Model
{
    protected $fillable = ['name', 'name_bn', 'charge', 'is_active', 'is_inside_dhaka', 'estimated_days'];

    protected function casts(): array
    {
        return [
            'charge' => 'decimal:2',
            'is_active' => 'boolean',
            'is_inside_dhaka' => 'boolean',
        ];
    }

    public function districts()
    {
        return $this->belongsToMany(District::class, 'delivery_zone_districts');
    }
}
