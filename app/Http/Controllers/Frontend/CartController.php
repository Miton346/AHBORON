<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\ProductVariant;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class CartController extends Controller
{
    public function __construct(private CartService $cart, private CheckoutService $checkout) {}

    public function show(Request $request): Response
    {
        $cart = $this->cart->current($request);
        $cart->load('items.variant.product.images');

        $items = $cart->items->map(function (CartItem $item) {
            $v = $item->variant;

            return [
                'id' => $item->id,
                'name' => $v->product->name_en ?: $v->product->name_bn,
                'size' => $v->size,
                'quantity' => $item->quantity,
                'max' => min($v->stock_quantity, 10),
                'unit_price' => $this->checkout->unitPrice($v),
                'line_total' => round($this->checkout->unitPrice($v) * $item->quantity, 2),
                'image' => optional($v->product->images->first())->path,
            ];
        })->values();

        $quote = $this->checkout->quote($cart, null, $cart->coupon_code);

        return Inertia::render('Frontend/Cart', [
            'items' => $items,
            'summary' => [
                'subtotal' => $quote['subtotal'],
                'discount' => $quote['discount'],
                'coupon_code' => $cart->coupon_code,
            ],
        ]);
    }

    public function add(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_variant_id' => ['required', 'exists:product_variants,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:10'],
        ]);

        try {
            $this->cart->add($request, ProductVariant::findOrFail($data['product_variant_id']), $data['quantity']);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Added to cart.');
    }

    public function update(Request $request, CartItem $item): RedirectResponse
    {
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:0', 'max:10']]);

        try {
            $this->cart->setQuantity($request, $item, $data['quantity']);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back();
    }

    public function destroy(Request $request, CartItem $item): RedirectResponse
    {
        $this->cart->remove($request, $item);

        return back()->with('success', 'Item removed.');
    }
}
