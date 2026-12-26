<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Services\OrderStatusService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function __construct(private OrderStatusService $statuses)
    {
        $this->middleware('permission:orders.view')->only(['index', 'show']);
        $this->middleware('permission:orders.manage')->only(['updateStatus', 'verifyPayment', 'updateShipping']);
    }

    public function index(Request $request): Response
    {
        $query = Order::query()->with('district:id,name_bn')->latest();

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }
        if ($payment = $request->string('payment_status')->toString()) {
            $query->where('payment_status', $payment);
        }
        if ($search = trim($request->string('q')->toString())) {
            $query->where(fn ($q) => $q->where('order_number', 'like', "%{$search}%")
                ->orWhere('mobile', 'like', "%{$search}%")
                ->orWhere('customer_name', 'like', "%{$search}%"));
        }

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $query->paginate(20)->withQueryString()->through(fn (Order $o) => [
                'id' => $o->id,
                'order_number' => $o->order_number,
                'customer_name' => $o->customer_name,
                'mobile' => $o->mobile,
                'district' => $o->district?->name_bn,
                'total' => (float) $o->total,
                'payment_method' => $o->payment_method,
                'payment_status' => $o->payment_status,
                'status' => $o->status,
                'created_at' => $o->created_at->format('d M Y, h:i A'),
            ]),
            'filters' => $request->only(['status', 'payment_status', 'q']),
            'statuses' => Order::STATUSES,
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['items', 'district', 'upazila', 'deliveryZone', 'payments', 'histories.changedBy:id,name']);

        return Inertia::render('Admin/Orders/Show', [
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'created_at' => $order->created_at->format('d M Y, h:i A'),
                'customer_name' => $order->customer_name,
                'mobile' => $order->mobile,
                'alt_mobile' => $order->alt_mobile,
                'email' => $order->email,
                'address' => $order->full_address,
                'area' => $order->area,
                'district' => $order->district?->name_bn,
                'upazila' => $order->upazila?->name_bn,
                'delivery_zone' => $order->deliveryZone?->name_bn,
                'delivery_instructions' => $order->delivery_instructions,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'payment_method' => $order->payment_method,
                'subtotal' => (float) $order->subtotal,
                'discount' => (float) $order->discount,
                'delivery_charge' => (float) $order->delivery_charge,
                'total' => (float) $order->total,
                'courier_name' => $order->courier_name,
                'tracking_number' => $order->tracking_number,
                'admin_notes' => $order->admin_notes,
                'items' => $order->items->map(fn ($i) => [
                    'name' => $i->product_name, 'sku' => $i->sku, 'size' => $i->size, 'quantity' => $i->quantity,
                    'unit_price' => (float) $i->unit_price, 'line_total' => (float) $i->line_total,
                    'unit_cost' => (float) $i->unit_cost,
                ])->values(),
                'payments' => $order->payments->map(fn ($p) => [
                    'id' => $p->id, 'method' => $p->method, 'amount' => (float) $p->amount,
                    'transaction_id' => $p->transaction_id, 'sender_number' => $p->sender_number,
                    'status' => $p->status, 'verified_at' => $p->verified_at?->format('d M Y, h:i A'),
                ])->values(),
                'history' => $order->histories->map(fn ($h) => [
                    'from' => $h->from_status, 'to' => $h->to_status, 'note' => $h->note,
                    'by' => $h->changedBy?->name ?? 'সিস্টেম', 'at' => $h->created_at->format('d M Y, h:i A'),
                ])->values(),
            ],
            'statuses' => Order::STATUSES,
            'couriers' => config('shop.couriers', []),
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:' . implode(',', Order::STATUSES)],
            'note' => ['nullable', 'string', 'max:300'],
        ]);

        // Cancelling or returning restores stock for the order's items.
        $restock = in_array($data['status'], ['cancelled', 'returned'], true) && ! in_array($order->status, ['cancelled', 'returned'], true);

        DB::transaction(function () use ($order, $data, $restock, $request) {
            if ($restock) {
                $inventory = app(\App\Services\InventoryService::class);
                foreach ($order->items as $item) {
                    if ($item->product_variant_id) {
                        $variant = \App\Models\ProductVariant::find($item->product_variant_id);
                        if ($variant) {
                            $inventory->adjust($variant, $item->quantity, $data['status'] === 'returned' ? 'return_in' : 'cancel_restock',
                                Order::class, $order->id, "Restocked on {$data['status']}", $request->user()->id);
                        }
                    }
                }
            }

            $this->statuses->transition($order, $data['status'], $request->user()->id, $data['note'] ?? null);
        });

        \App\Services\ActivityLogger::log('order.status_changed', $order, ['to' => $data['status']]);

        return back()->with('success', 'অর্ডারের স্ট্যাটাস আপডেট হয়েছে।');
    }

    /** Admin verifies a bKash/Nagad transaction. Payment is marked verified only here. */
    public function verifyPayment(Request $request, Payment $payment): RedirectResponse
    {
        $data = $request->validate([
            'decision' => ['required', 'in:verified,rejected'],
            'notes' => ['nullable', 'string', 'max:300'],
        ]);

        if ($payment->status !== 'pending') {
            return back()->with('error', 'এই পেমেন্টটি ইতিমধ্যে প্রক্রিয়া করা হয়েছে।');
        }

        DB::transaction(function () use ($payment, $data, $request) {
            $payment->update([
                'status' => $data['decision'],
                'verified_by' => $request->user()->id,
                'verified_at' => now(),
                'notes' => $data['notes'] ?? null,
            ]);

            $payment->order->update([
                'payment_status' => $data['decision'] === 'verified' ? 'paid' : 'failed',
            ]);
        });

        \App\Services\ActivityLogger::log('payment.' . $data['decision'], $payment);

        return back()->with('success', $data['decision'] === 'verified' ? 'পেমেন্ট যাচাই করা হয়েছে।' : 'পেমেন্ট প্রত্যাখ্যান করা হয়েছে।');
    }

    public function updateShipping(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'courier_name' => ['nullable', 'string', 'max:100'],
            'tracking_number' => ['nullable', 'string', 'max:100'],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $order->update($data);

        return back()->with('success', 'তথ্য সংরক্ষণ হয়েছে।');
    }

    public function invoice(Order $order)
    {
        $order->load(['items', 'district', 'upazila']);

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.invoice', ['order' => $order])
            ->setPaper('a4')->setOption(['isRemoteEnabled' => false, 'isFontSubsettingEnabled' => true]);

        return $pdf->download("AHBORON-Invoice-{$order->order_number}.pdf");
    }

    public function receipt(Order $order)
    {
        $order->load(['items', 'district', 'upazila']);

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.receipt', ['order' => $order])
            ->setPaper([0, 0, 226.77, 600]); // 80mm thermal width

        return $pdf->download("AHBORON-Receipt-{$order->order_number}.pdf");
    }
}
