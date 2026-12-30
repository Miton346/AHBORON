<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Coupon;
use App\Models\DeliveryZone;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    public function __construct(
        private InventoryService $inventory,
        private OrderNumberService $numbers,
        private OrderStatusService $statuses,
    ) {}

    /** Totals are always recalculated on the server. Client-side totals are never trusted. */
    public function quote(Cart $cart, ?DeliveryZone $zone, ?string $couponCode): array
    {
        $cart->loadMissing('items.variant.product');

        $subtotal = 0.0;
        foreach ($cart->items as $item) {
            $subtotal += $this->unitPrice($item->variant) * $item->quantity;
        }

        $discount = 0.0;
        $coupon = $couponCode ? Coupon::where('code', strtoupper($couponCode))->first() : null;
        if ($couponCode && (! $coupon || ! $coupon->isUsableFor($subtotal))) {
            throw ValidationException::withMessages(['coupon_code' => 'এই কুপন কোডটি বৈধ নয় বা শর্ত পূরণ হয়নি।']);
        }
        if ($coupon) {
            $discount = $coupon->type === 'percent'
                ? round($subtotal * ((float) $coupon->value / 100), 2)
                : min((float) $coupon->value, $subtotal);
        }

        $delivery = $zone ? (float) $zone->charge : 0.0;

        return [
            'subtotal' => round($subtotal, 2),
            'discount' => round($discount, 2),
            'delivery_charge' => round($delivery, 2),
            'total' => round(max(0, $subtotal - $discount + $delivery), 2),
            'coupon' => $coupon,
        ];
    }

    /**
     * Places the order atomically: validates stock, decrements it through InventoryService,
     * snapshots prices and cost, and creates the payment record. Nothing is marked paid here.
     */
    public function placeOrder(Cart $cart, array $data, ?int $userId, string $ip): Order
    {
        return DB::transaction(function () use ($cart, $data, $userId, $ip) {
            $cart->load('items.variant.product');
            if ($cart->items->isEmpty()) {
                throw ValidationException::withMessages(['cart' => 'আপনার কার্ট খালি।']);
            }

            $zone = isset($data['delivery_zone_id']) ? DeliveryZone::where('is_active', true)->find($data['delivery_zone_id']) : null;
            $quote = $this->quote($cart, $zone, $data['coupon_code'] ?? null);

            $order = Order::create([
                'order_number' => $this->numbers->generate(),
                'user_id' => $userId,
                'customer_name' => $data['customer_name'],
                'mobile' => $data['mobile'],
                'alt_mobile' => $data['alt_mobile'] ?? null,
                'email' => $data['email'] ?? null,
                'district_id' => $data['district_id'],
                'upazila_id' => $data['upazila_id'] ?? null,
                'area' => $data['area'] ?? null,
                'full_address' => $data['full_address'],
                'delivery_instructions' => $data['delivery_instructions'] ?? null,
                'delivery_zone_id' => $zone?->id,
                'subtotal' => $quote['subtotal'],
                'discount' => $quote['discount'],
                'coupon_code' => $quote['coupon']?->code,
                'delivery_charge' => $quote['delivery_charge'],
                'total' => $quote['total'],
                'payment_method' => $data['payment_method'],
                'payment_status' => $data['payment_method'] === 'cod' ? 'unpaid' : 'pending_verification',
                'status' => 'pending',
                'ip_address' => $ip,
            ]);

            foreach ($cart->items as $item) {
                $variant = $item->variant;
                $unit = $this->unitPrice($variant);

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $variant->id,
                    'product_name' => $variant->product->name_en ?: $variant->product->name_bn,
                    'sku' => $variant->sku,
                    'size' => $variant->size,
                    'quantity' => $item->quantity,
                    'unit_price' => $unit,
                    'line_total' => round($unit * $item->quantity, 2),
                    'unit_cost' => $this->averageCost($variant->id),
                ]);

                $this->inventory->adjust($variant, -$item->quantity, 'sale_out', Order::class, $order->id, 'Order placed', $userId);
            }

            if ($quote['coupon']) {
                $quote['coupon']->increment('times_used');
            }

            Payment::create([
                'order_id' => $order->id,
                'method' => $data['payment_method'],
                'amount' => $quote['total'],
                'transaction_id' => $data['transaction_id'] ?? null,
                'sender_number' => $data['sender_number'] ?? null,
                'status' => 'pending',
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'changed_by' => $userId,
                'from_status' => null,
                'to_status' => 'pending',
                'note' => 'Order created',
            ]);

            $cart->items()->delete();
            $cart->delete();

            return $order;
        });
    }

    public function unitPrice($variant): float
    {
        if ($variant->price_override !== null) {
            return (float) $variant->price_override;
        }

        return $variant->product->currentPrice();
    }

    /** Average purchase rate across received purchase lines, used for profit reporting. */
    private function averageCost(int $variantId): float
    {
        $avg = \App\Models\PurchaseItem::where('product_variant_id', $variantId)
            ->where('received_quantity', '>', 0)
            ->avg('rate');

        return round((float) $avg, 2);
    }
}
