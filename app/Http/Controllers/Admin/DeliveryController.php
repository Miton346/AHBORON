<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DeliveryZone;
use App\Models\District;
use App\Models\Order;
use App\Models\Upazila;
use App\Services\StorefrontCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DeliveryController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:delivery.view')->only('index');
        $this->middleware('permission:delivery.manage')->except('index');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Delivery/Index', [
            'zones' => DeliveryZone::with('districts:id,name_bn')->orderBy('id')->get()->map(fn ($z) => [
                'id' => $z->id,
                'name' => $z->name,
                'name_bn' => $z->name_bn,
                'charge' => (float) $z->charge,
                'estimated_days' => $z->estimated_days,
                'is_active' => $z->is_active,
                'district_ids' => $z->districts->pluck('id')->values(),
                'districts' => $z->districts->pluck('name_bn')->values(),
            ]),
            'districts' => District::orderBy('name_en')->get(['id', 'name_bn']),
            'upazila_count' => Upazila::count(),
            'queue' => Order::whereIn('status', ['confirmed', 'processing', 'shipped'])->with('district:id,name_bn')
                ->latest()->limit(50)->get()->map(fn ($o) => [
                    'id' => $o->id,
                    'order_number' => $o->order_number,
                    'customer' => $o->customer_name,
                    'mobile' => $o->mobile,
                    'district' => $o->district?->name_bn,
                    'status' => $o->status,
                    'courier' => $o->courier_name,
                    'tracking' => $o->tracking_number,
                ]),
            'couriers' => config('shop.couriers', []),
        ]);
    }

    public function updateZone(Request $request, DeliveryZone $zone): RedirectResponse
    {
        $data = $request->validate([
            'charge' => ['required', 'numeric', 'min:0', 'max:10000'],
            'estimated_days' => ['required', 'integer', 'min:0', 'max:60'],
            'district_ids' => ['nullable', 'array'],
            'district_ids.*' => ['integer', 'exists:districts,id'],
        ]);

        $zone->update([
            'charge' => $data['charge'],
            'estimated_days' => $data['estimated_days'],
            'is_active' => $request->boolean('is_active'),
        ]);
        $zone->districts()->sync($data['district_ids'] ?? []);

        StorefrontCache::flush();

        return back()->with('success', 'ডেলিভারি সেটিংস আপডেট হয়েছে।');
    }

    /**
     * Imports upazilas from CSV with headers: district_en,upazila_en,upazila_bn.
     * Duplicates are skipped, and unknown district names are reported rather than guessed.
     */
    public function importUpazilas(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:csv,txt', 'max:2048']]);

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $header = fgetcsv($handle);
        $expected = ['district_en', 'upazila_en', 'upazila_bn'];
        if (array_map('strtolower', array_map('trim', (array) $header)) !== $expected) {
            fclose($handle);

            return back()->with('error', 'CSV হেডার হতে হবে: district_en, upazila_en, upazila_bn');
        }

        $districts = District::all()->keyBy(fn ($d) => strtolower($d->name_en));
        $created = 0;
        $skipped = 0;
        $unknown = [];

        while (($row = fgetcsv($handle)) !== false) {
            if (count($row) < 2 || trim($row[1]) === '') {
                continue;
            }
            [$districtName, $upazilaEn, $upazilaBn] = array_pad(array_map('trim', $row), 3, '');
            $district = $districts[strtolower($districtName)] ?? null;

            if (! $district) {
                $unknown[$districtName] = true;
                continue;
            }

            $exists = Upazila::where('district_id', $district->id)->where('name_en', $upazilaEn)->exists();
            if ($exists) {
                $skipped++;
                continue;
            }

            Upazila::create(['district_id' => $district->id, 'name_en' => $upazilaEn, 'name_bn' => $upazilaBn ?: $upazilaEn]);
            $created++;
        }
        fclose($handle);

        $message = "{$created}টি উপজেলা যুক্ত হয়েছে, {$skipped}টি আগে থেকে ছিল।";
        if ($unknown) {
            $message .= ' অজানা জেলা: ' . implode(', ', array_keys($unknown));
        }

        return back()->with($created || $skipped ? 'success' : 'error', $message);
    }
}
