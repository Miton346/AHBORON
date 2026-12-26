<?php

namespace Database\Seeders;

use App\Models\HomepageSection;
use Illuminate\Database\Seeder;

class HomepageSectionSeeder extends Seeder
{
    public function run(): void
    {
        $sections = [
            ['hero', 'Hero Banners', 'প্রধান ব্যানার'],
            ['categories', 'Shop by Categories', 'ক্যাটাগরি অনুযায়ী কেনাকাটা'],
            ['trending', 'Trending Products', 'ট্রেন্ডিং পণ্য'],
            ['new_arrivals', 'New Arrivals', 'নতুন আগমন'],
            ['best_sellers', 'Best Sellers', 'বেস্ট সেলার'],
            ['featured', 'Featured Collection', 'ফিচার্ড কালেকশন'],
            ['promo', 'Promotional Banners', 'প্রমোশনাল ব্যানার'],
            ['newsletter', 'Newsletter', 'নিউজলেটার'],
        ];

        foreach ($sections as $i => [$key, $en, $bn]) {
            HomepageSection::updateOrCreate(
                ['key' => $key],
                ['title_en' => $en, 'title_bn' => $bn, 'sort_order' => $i + 1, 'is_visible' => true],
            );
        }
    }
}
