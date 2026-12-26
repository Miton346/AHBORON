<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CouponController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:coupons.view')->only('index');
        $this->middleware('permission:coupons.manage')->except('index');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Coupons/Index', [
            'coupons' => Coupon::latest()->get()->map(fn (Coupon $c) => [
                'id' => $c->id,
                'code' => $c->code,
                'type' => $c->type,
                'value' => (float) $c->value,
                'min_order_amount' => (float) $c->min_order_amount,
                'usage_limit' => $c->usage_limit,
                'times_used' => $c->times_used,
                'starts_at' => $c->starts_at?->format('Y-m-d\TH:i'),
                'expires_at' => $c->expires_at?->format('Y-m-d\TH:i'),
                'is_active' => $c->is_active,
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Coupon::create($this->validated($request));

        return back()->with('success', 'কুপন তৈরি হয়েছে।');
    }

    public function update(Request $request, Coupon $coupon): RedirectResponse
    {
        $coupon->update($this->validated($request, $coupon));

        return back()->with('success', 'কুপন আপডেট হয়েছে।');
    }

    public function destroy(Coupon $coupon): RedirectResponse
    {
        if ($coupon->times_used > 0) {
            $coupon->update(['is_active' => false]);

            return back()->with('success', 'কুপনটি ব্যবহৃত হয়েছে, তাই নিষ্ক্রিয় করা হয়েছে।');
        }
        $coupon->delete();

        return back()->with('success', 'কুপন মুছে ফেলা হয়েছে।');
    }

    private function validated(Request $request, ?Coupon $coupon = null): array
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50', 'alpha_dash', 'unique:coupons,code' . ($coupon ? ',' . $coupon->id : '')],
            'type' => ['required', 'in:percent,fixed'],
            'value' => ['required', 'numeric', 'min:0.01', 'max:100000'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
        ], ['code.alpha_dash' => 'কুপন কোডে শুধু অক্ষর, সংখ্যা, - ও _ ব্যবহার করুন।']);

        if ($data['type'] === 'percent' && $data['value'] > 100) {
            abort(422, 'শতাংশ ছাড় ১০০-এর বেশি হতে পারে না।');
        }

        return [
            'code' => strtoupper($data['code']),
            'type' => $data['type'],
            'value' => $data['value'],
            'min_order_amount' => $data['min_order_amount'] ?? 0,
            'usage_limit' => $data['usage_limit'] ?? null,
            'starts_at' => $data['starts_at'] ?? null,
            'expires_at' => $data['expires_at'] ?? null,
            'is_active' => $request->boolean('is_active', true),
        ];
    }
}
