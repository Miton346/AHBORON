<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\District;
use App\Models\DeliveryZone;
use App\Models\Order;
use App\Models\Upazila;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class CheckoutController extends Controller
{
    public function __construct(private CartService $cart, private CheckoutService $checkout) {}

    public function show(Request $request): Response|RedirectResponse
    {
        $cart = $this->cart->current($request, false);
        if (! $cart || $cart->items()->doesntExist()) {
            return redirect()->route('cart.show')->with('error', 'Your cart is empty.');
        }

        return Inertia::render('Frontend/Checkout', [
            'districts' => District::orderBy('name_en')->get(['id', 'name_en', 'name_bn']),
            'zones' => DeliveryZone::where('is_active', true)->with('districts:id')->get()->map(fn ($z) => [
                'id' => $z->id, 'name_en' => $z->name, 'name_bn' => $z->name_bn, 'charge' => (float) $z->charge,
                'district_ids' => $z->districts->pluck('id')->values(),
            ])->values(),
            'upazilas' => Upazila::orderBy('name_en')->get(['id', 'district_id', 'name_en', 'name_bn']),
            'payment_methods' => collect(config('payments.methods'))->map(fn ($m, $k) => [
                'key' => $k, 'label' => $m['label'], 'mode' => $m['mode'],
                'number' => $m['number'] ?? null,
            ])->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'mobile' => ['required', 'regex:/^01[3-9]\d{8}$/'],
            'alt_mobile' => ['nullable', 'regex:/^01[3-9]\d{8}$/', 'different:mobile'],
            'email' => ['nullable', 'email', 'max:150'],
            'district_id' => ['required', 'exists:districts,id'],
            'upazila_id' => ['nullable', 'exists:upazilas,id'],
            'area' => ['nullable', 'string', 'max:150'],
            'full_address' => ['required', 'string', 'max:500'],
            'delivery_instructions' => ['nullable', 'string', 'max:300'],
            'payment_method' => ['required', 'in:'.implode(',', array_keys(config('payments.methods')))],
            'sender_number' => ['required_if:payment_method,bkash,nagad,rocket', 'nullable', 'regex:/^01[3-9]\d{8}$/'],
            'transaction_id' => ['required_if:payment_method,bkash,nagad,rocket', 'nullable', 'string', 'max:100'],
            'coupon_code' => ['nullable', 'string', 'max:50'],
        ], [
            'mobile.regex' => 'Enter a valid Bangladeshi mobile number (e.g. 017XXXXXXXX).',
            'alt_mobile.different' => 'The alternative number must be different from the main number.',
            'transaction_id.required_if' => 'Please enter the transaction ID for mobile payment.',
        ]);

        // The delivery zone is derived from the district on the server. The client's choice is never trusted.
        $zone = DeliveryZone::where('is_active', true)
            ->whereHas('districts', fn ($q) => $q->where('districts.id', $data['district_id']))
            ->first();
        if (! $zone) {
            throw ValidationException::withMessages(['district_id' => 'We do not deliver to this district right now.']);
        }
        $data['delivery_zone_id'] = $zone->id;

        if (isset($data['upazila_id'])) {
            $belongs = Upazila::where('id', $data['upazila_id'])->where('district_id', $data['district_id'])->exists();
            if (! $belongs) {
                throw ValidationException::withMessages(['upazila_id' => 'The selected upazila does not match the district.']);
            }
        }

        $cart = $this->cart->current($request, false);
        if (! $cart) {
            return redirect()->route('cart.show')->with('error', 'Your cart is empty.');
        }

        try {
            $order = $this->checkout->placeOrder($cart, $data, $request->user()?->id, $request->ip());
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage())->withInput();
        }

        if (! $request->user()) {
            $request->session()->push('guest_orders', $order->order_number);
        }

        return redirect()->route('orders.receipt', $order->order_number)
            ->with('success', 'Your order has been placed successfully.');
    }
}
