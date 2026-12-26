<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            ['general', 'site_name', 'AHBORON'],
            ['general', 'site_name_bn', 'আহবরন'],
            ['general', 'default_language', 'bn'],
            ['contact', 'phone', ''],
            ['contact', 'whatsapp', ''],
            ['contact', 'email', ''],
            ['contact', 'address', ''],
            ['social', 'facebook', ''],
            ['social', 'instagram', ''],
            ['announcement', 'announcement_bar', ''],
            ['seo', 'meta_title', 'AHBORON - প্রিমিয়াম ফ্যাশন'],
            ['seo', 'meta_description', ''],
            ['shipping', 'free_delivery_threshold', 0],
            ['payments', 'cod_enabled', true],
            ['payments', 'bkash_enabled', true],
            ['payments', 'nagad_enabled', true],
        ];

        foreach ($defaults as [$group, $key, $value]) {
            Setting::firstOrCreate(['key' => $key], ['group' => $group, 'value' => ['v' => $value]]);
        }
    }
}
