<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'is_staff' => $user->isStaff(),
                    'roles' => $user->getRoleNames(),
                ] : null,
            ],
            'shop' => [
                'name' => \App\Models\Setting::getValue('site_name', 'AHBORON'),
                'name_bn' => \App\Models\Setting::getValue('site_name_bn', 'AHBORON'),
                'announcement' => \App\Models\Setting::getValue('announcement_bar', ''),
                'whatsapp' => \App\Models\Setting::getValue('whatsapp', ''),
                'phone' => \App\Models\Setting::getValue('phone', ''),
                'logo' => \App\Models\Setting::getValue('logo'),
                'favicon' => \App\Models\Setting::getValue('favicon'),
                'currency' => '৳',
                'cart_count' => fn () => app(\App\Services\CartService::class)->count($request),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ]);
    }
}
