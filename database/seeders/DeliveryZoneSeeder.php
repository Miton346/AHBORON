<?php

namespace Database\Seeders;

use App\Models\DeliveryZone;
use App\Models\District;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DeliveryZoneSeeder extends Seeder
{
    public function run(): void
    {
        $inside = DeliveryZone::updateOrCreate(
            ['name' => 'Inside Dhaka'],
            ['name_bn' => 'ঢাকার ভিতরে', 'charge' => config('shop.delivery_zones.inside_dhaka.default_fee'),
                'is_inside_dhaka' => true, 'estimated_days' => 1, 'is_active' => true],
        );
        $inside->districts()->sync(District::where('slug', 'dhaka')->pluck('id'));

        $outside = DeliveryZone::updateOrCreate(
            ['name' => 'Outside Dhaka'],
            ['name_bn' => 'ঢাকার বাইরে', 'charge' => config('shop.delivery_zones.outside_dhaka.default_fee'),
                'is_inside_dhaka' => false, 'estimated_days' => 3, 'is_active' => true],
        );
        $outside->districts()->sync(District::where('slug', '!=', 'dhaka')->pluck('id'));
    }
}
