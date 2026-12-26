<?php

namespace Database\Seeders;

use App\Models\District;
use App\Models\Division;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * All 8 divisions and 64 districts of Bangladesh (English and Bangla names).
 * Upazilas are intentionally not seeded here: import the verified upazila list
 * through the admin Delivery Management > Import page or a CSV.
 */
class BangladeshLocationSeeder extends Seeder
{
    private const DATA = [
        ['Dhaka', 'ঢাকা', [
            ['Dhaka', 'ঢাকা'], ['Faridpur', 'ফরিদপুর'], ['Gazipur', 'গাজীপুর'], ['Gopalganj', 'গোপালগঞ্জ'],
            ['Kishoreganj', 'কিশোরগঞ্জ'], ['Madaripur', 'মাদারীপুর'], ['Manikganj', 'মানিকগঞ্জ'],
            ['Munshiganj', 'মুন্সীগঞ্জ'], ['Narayanganj', 'নারায়ণগঞ্জ'], ['Narsingdi', 'নরসিংদী'],
            ['Rajbari', 'রাজবাড়ী'], ['Shariatpur', 'শরীয়তপুর'], ['Tangail', 'টাঙ্গাইল'],
        ]],
        ['Chattogram', 'চট্টগ্রাম', [
            ['Bandarban', 'বান্দরবান'], ['Brahmanbaria', 'ব্রাহ্মণবাড়িয়া'], ['Chandpur', 'চাঁদপুর'],
            ['Chattogram', 'চট্টগ্রাম'], ["Cox's Bazar", 'কক্সবাজার'], ['Cumilla', 'কুমিল্লা'], ['Feni', 'ফেনী'],
            ['Khagrachhari', 'খাগড়াছড়ি'], ['Lakshmipur', 'লক্ষ্মীপুর'], ['Noakhali', 'নোয়াখালী'], ['Rangamati', 'রাঙ্গামাটি'],
        ]],
        ['Rajshahi', 'রাজশাহী', [
            ['Bogura', 'বগুড়া'], ['Joypurhat', 'জয়পুরহাট'], ['Naogaon', 'নওগাঁ'], ['Natore', 'নাটোর'],
            ['Chapai Nawabganj', 'চাঁপাইনবাবগঞ্জ'], ['Pabna', 'পাবনা'], ['Rajshahi', 'রাজশাহী'], ['Sirajganj', 'সিরাজগঞ্জ'],
        ]],
        ['Khulna', 'খুলনা', [
            ['Bagerhat', 'বাগেরহাট'], ['Chuadanga', 'চুয়াডাঙ্গা'], ['Jashore', 'যশোর'], ['Jhenaidah', 'ঝিনাইদহ'],
            ['Khulna', 'খুলনা'], ['Kushtia', 'কুষ্টিয়া'], ['Magura', 'মাগুরা'], ['Meherpur', 'মেহেরপুর'],
            ['Narail', 'নড়াইল'], ['Satkhira', 'সাতক্ষীরা'],
        ]],
        ['Barishal', 'বরিশাল', [
            ['Barguna', 'বরগুনা'], ['Barishal', 'বরিশাল'], ['Bhola', 'ভোলা'], ['Jhalokathi', 'ঝালকাঠি'],
            ['Patuakhali', 'পটুয়াখালী'], ['Pirojpur', 'পিরোজপুর'],
        ]],
        ['Sylhet', 'সিলেট', [
            ['Habiganj', 'হবিগঞ্জ'], ['Moulvibazar', 'মৌলভীবাজার'], ['Sunamganj', 'সুনামগঞ্জ'], ['Sylhet', 'সিলেট'],
        ]],
        ['Rangpur', 'রংপুর', [
            ['Dinajpur', 'দিনাজপুর'], ['Gaibandha', 'গাইবান্ধা'], ['Kurigram', 'কুড়িগ্রাম'], ['Lalmonirhat', 'লালমনিরহাট'],
            ['Nilphamari', 'নীলফামারী'], ['Panchagarh', 'পঞ্চগড়'], ['Rangpur', 'রংপুর'], ['Thakurgaon', 'ঠাকুরগাঁও'],
        ]],
        ['Mymensingh', 'ময়মনসিংহ', [
            ['Jamalpur', 'জামালপুর'], ['Mymensingh', 'ময়মনসিংহ'], ['Netrokona', 'নেত্রকোণা'], ['Sherpur', 'শেরপুর'],
        ]],
    ];

    public function run(): void
    {
        foreach (self::DATA as $order => [$divEn, $divBn, $districts]) {
            $division = Division::updateOrCreate(
                ['name_en' => $divEn],
                ['name_bn' => $divBn, 'sort_order' => $order + 1],
            );

            foreach ($districts as [$en, $bn]) {
                District::updateOrCreate(
                    ['slug' => Str::slug($en)],
                    ['division_id' => $division->id, 'name_en' => $en, 'name_bn' => $bn],
                );
            }
        }
    }
}
