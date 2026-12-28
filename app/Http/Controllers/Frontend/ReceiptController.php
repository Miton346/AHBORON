<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Receipts are shown only to the customer who placed the order (matched by user id
 * or, for guests, by the order number kept in their session).
 */
class ReceiptController extends Controller
{
    public function show(Request $request, string $orderNumber): Response
    {
        $order = Order::where('order_number', $orderNumber)
            ->with(['items', 'district', 'upazila', 'payments', 'histories'])->firstOrFail();

        $guestOrders = (array) $request->session()->get('guest_orders', []);
        $owns = ($request->user() && $order->user_id === $request->user()->id)
            || in_array($order->order_number, $guestOrders, true)
            || ($request->user()?->isStaff() ?? false);
        abort_unless($owns, 404);

        return Inertia::render('Frontend/Receipt', [
            'order' => [
                'order_number' => $order->order_number,
                'date' => $order->created_at->format('d M Y, h:i A'),
                'customer_name' => $order->customer_name,
                'mobile' => $order->mobile,
                'address' => $order->full_address,
                'district' => $order->district?->name_en ?: $order->district?->name_bn,
                'upazila' => $order->upazila?->name_en ?: $order->upazila?->name_bn,
                'payment_method' => $order->payment_method,
                'payment_status' => $order->payment_status,
                'status' => $order->status,
                'subtotal' => (float) $order->subtotal,
                'discount' => (float) $order->discount,
                'delivery_charge' => (float) $order->delivery_charge,
                'total' => (float) $order->total,
                'items' => $order->items->map(fn ($i) => [
                    'name' => $i->product_name, 'sku' => $i->sku, 'size' => $i->size,
                    'quantity' => $i->quantity, 'unit_price' => (float) $i->unit_price, 'line_total' => (float) $i->line_total,
                ])->values(),
                'history' => $order->histories->map(fn ($h) => ['status' => $h->to_status, 'at' => $h->created_at->format('d M Y, h:i A')])->values(),
            ],
        ]);
    }
}
