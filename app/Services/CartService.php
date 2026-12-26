<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use RuntimeException;

/**
 * Logged-in users get a cart tied to user_id. Guests get one tied to the session id.
 * On login, the guest cart can be merged (see mergeGuestCartInto).
 */
class CartService
{
    public function current(Request $request, bool $create = true): ?Cart
    {
        $user = $request->user();

        if ($user) {
            return $create
                ? Cart::firstOrCreate(['user_id' => $user->id])
                : Cart::where('user_id', $user->id)->first();
        }

        $sessionId = $request->session()->getId();

        return $create
            ? Cart::firstOrCreate(['session_id' => $sessionId, 'user_id' => null])
            : Cart::where('session_id', $sessionId)->whereNull('user_id')->first();
    }

    public function add(Request $request, ProductVariant $variant, int $quantity): Cart
    {
        $variant->loadMissing('product');
        if ($variant->product->status !== 'active') {
            throw new RuntimeException('এই পণ্যটি এখন কেনা যাবে না।');
        }
        $this->assertQuantityAllowed($variant, $quantity);

        $cart = $this->current($request);
        $item = CartItem::firstOrNew(['cart_id' => $cart->id, 'product_variant_id' => $variant->id]);
        $newQty = ($item->exists ? $item->quantity : 0) + $quantity;
        $this->assertQuantityAllowed($variant, $newQty);

        $item->quantity = $newQty;
        $item->save();

        return $cart;
    }

    public function setQuantity(Request $request, CartItem $item, int $quantity): void
    {
        $cart = $this->current($request, false);
        abort_unless($cart && $item->cart_id === $cart->id, 404);

        if ($quantity <= 0) {
            $item->delete();

            return;
        }

        $this->assertQuantityAllowed($item->variant, $quantity);
        $item->update(['quantity' => $quantity]);
    }

    public function remove(Request $request, CartItem $item): void
    {
        $cart = $this->current($request, false);
        abort_unless($cart && $item->cart_id === $cart->id, 404);
        $item->delete();
    }

    public function count(Request $request): int
    {
        $cart = $this->current($request, false);

        return $cart ? (int) $cart->items()->sum('quantity') : 0;
    }

    /** Moves items from the guest session cart into the user's cart after login. */
    public function mergeGuestCartInto(Request $request): void
    {
        $guest = Cart::where('session_id', $request->session()->getId())->whereNull('user_id')->first();
        if (! $guest || ! $request->user()) {
            return;
        }

        $userCart = Cart::firstOrCreate(['user_id' => $request->user()->id]);

        foreach ($guest->items as $item) {
            $existing = CartItem::firstOrNew(['cart_id' => $userCart->id, 'product_variant_id' => $item->product_variant_id]);
            $existing->quantity = min(
                ($existing->exists ? $existing->quantity : 0) + $item->quantity,
                max(1, (int) $item->variant->stock_quantity),
            );
            $existing->save();
        }

        $guest->delete();
    }

    private function assertQuantityAllowed(ProductVariant $variant, int $quantity): void
    {
        if ($quantity < 1) {
            throw new RuntimeException('পরিমাণ কমপক্ষে ১ হতে হবে।');
        }
        if ($quantity > $variant->stock_quantity) {
            throw new RuntimeException("এই সাইজে মাত্র {$variant->stock_quantity} টি স্টকে আছে।");
        }
        if ($quantity > config('shop.max_quantity_per_item', 10)) {
            throw new RuntimeException('একটি পণ্যের সর্বোচ্চ পরিমাণ ১০টি।');
        }
    }
}
