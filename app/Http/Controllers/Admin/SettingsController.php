<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Services\StorefrontCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    /** Keys the admin may edit. Anything not listed here is rejected. */
    private const TEXT_KEYS = [
        'site_name', 'site_name_bn', 'phone', 'whatsapp', 'email', 'address', 'facebook', 'instagram',
        'announcement_bar', 'meta_title', 'meta_description',
    ];

    public function __construct()
    {
        $this->middleware('permission:settings.view')->only('index');
        $this->middleware('permission:settings.manage')->except('index');
    }

    public function index(): Response
    {
        $values = [];
        foreach (array_merge(self::TEXT_KEYS, ['free_delivery_threshold', 'cod_enabled', 'bkash_enabled', 'nagad_enabled', 'logo', 'favicon']) as $key) {
            $values[$key] = Setting::getValue($key);
        }

        return Inertia::render('Admin/Settings/Index', ['values' => $values]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'site_name' => ['required', 'string', 'max:100'],
            'site_name_bn' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'regex:/^(\+?880|0)1[3-9]\d{8}$|^$/'],
            'whatsapp' => ['nullable', 'regex:/^(\+?880|0)1[3-9]\d{8}$|^$/'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:300'],
            'facebook' => ['nullable', 'url', 'max:255'],
            'instagram' => ['nullable', 'url', 'max:255'],
            'announcement_bar' => ['nullable', 'string', 'max:200'],
            'meta_title' => ['nullable', 'string', 'max:191'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'free_delivery_threshold' => ['nullable', 'numeric', 'min:0', 'max:100000'],
            'cod_enabled' => ['boolean'],
            'bkash_enabled' => ['boolean'],
            'nagad_enabled' => ['boolean'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp,svg', 'max:1024'],
            'favicon' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:512'],
        ]);

        foreach (self::TEXT_KEYS as $key) {
            Setting::putValue($key, $data[$key] ?? '', 'general');
        }
        Setting::putValue('free_delivery_threshold', (float) ($data['free_delivery_threshold'] ?? 0), 'shipping');
        foreach (['cod_enabled', 'bkash_enabled', 'nagad_enabled'] as $key) {
            Setting::putValue($key, $request->boolean($key), 'payments');
        }
        foreach (['logo', 'favicon'] as $asset) {
            if ($request->hasFile($asset)) {
                $old = Setting::getValue($asset);
                if ($old) {
                    Storage::disk('public')->delete($old);
                }
                Setting::putValue($asset, $request->file($asset)->store('branding', 'public'), 'branding');
            }
        }

        StorefrontCache::flush();

        \App\Services\ActivityLogger::log('settings.updated');

        return back()->with('success', 'সেটিংস সংরক্ষণ হয়েছে।');
    }
}
