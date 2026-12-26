<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\PurchasePayment;
use App\Models\Supplier;
use App\Services\PurchaseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class PurchaseController extends Controller
{
    public function __construct(private PurchaseService $receiving)
    {
        $this->middleware('permission:purchases.view')->only(['index', 'show', 'create']);
        $this->middleware('permission:purchases.manage')->except(['index', 'show', 'create']);
    }

    public function index(Request $request): Response
    {
        $query = Purchase::with('supplier:id,supplier_name')->latest('purchase_date')->latest('id');
        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        return Inertia::render('Admin/Purchases/Index', [
            'purchases' => $query->paginate(20)->withQueryString()->through(fn (Purchase $p) => [
                'id' => $p->id,
                'invoice_number' => $p->invoice_number,
                'supplier' => $p->supplier?->supplier_name,
                'purchase_date' => $p->purchase_date->format('d M Y'),
                'total_cost' => (float) $p->total_cost,
                'paid_amount' => (float) $p->paid_amount,
                'due_amount' => (float) $p->due_amount,
                'status' => $p->status,
            ]),
            'filters' => $request->only('status'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Purchases/Create', [
            'suppliers' => Supplier::where('is_active', true)->orderBy('supplier_name')->get(['id', 'supplier_name']),
            'variants' => ProductVariant::with('product:id,name_bn')->orderBy('sku')->get()->map(fn ($v) => [
                'id' => $v->id,
                'label' => $v->product->name_bn . ($v->size ? " ({$v->size})" : ''),
                'sku' => $v->sku,
                'stock' => $v->stock_quantity,
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'purchase_date' => ['required', 'date', 'before_or_equal:today'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.product_variant_id' => ['required', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'items.*.rate' => ['required', 'numeric', 'min:0.01', 'max:1000000'],
            'paid_amount' => ['nullable', 'numeric', 'min:0'],
            'paid_method' => ['nullable', 'string', 'max:30'],
            'paid_reference' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $total = 0.0;
        foreach ($data['items'] as $item) {
            $total += round($item['quantity'] * $item['rate'], 2);
        }
        $paid = round((float) ($data['paid_amount'] ?? 0), 2);
        if ($paid > $total) {
            return back()->withErrors(['paid_amount' => 'পরিশোধিত অর্থ মোট খরচের চেয়ে বেশি হতে পারে না।'])->withInput();
        }

        $purchase = DB::transaction(function () use ($data, $total, $paid, $request) {
            $purchase = Purchase::create([
                'invoice_number' => 'PUR-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5)),
                'supplier_id' => $data['supplier_id'],
                'purchase_date' => $data['purchase_date'],
                'total_cost' => $total,
                'paid_amount' => $paid,
                'due_amount' => round($total - $paid, 2),
                'status' => 'ordered',
                'notes' => $data['notes'] ?? null,
                'created_by' => $request->user()->id,
            ]);

            foreach ($data['items'] as $item) {
                PurchaseItem::create([
                    'purchase_id' => $purchase->id,
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity' => $item['quantity'],
                    'received_quantity' => 0,
                    'rate' => $item['rate'],
                    'line_total' => round($item['quantity'] * $item['rate'], 2),
                ]);
            }

            if ($paid > 0) {
                PurchasePayment::create([
                    'purchase_id' => $purchase->id,
                    'amount' => $paid,
                    'method' => $data['paid_method'] ?? 'cash',
                    'reference' => $data['paid_reference'] ?? null,
                    'paid_on' => $data['purchase_date'],
                ]);
            }

            return $purchase;
        });

        return redirect()->route('admin.purchases.show', $purchase)->with('success', 'ক্রয় অর্ডার তৈরি হয়েছে।');
    }

    public function show(Purchase $purchase): Response
    {
        $purchase->load(['supplier', 'items.variant.product', 'payments']);

        return Inertia::render('Admin/Purchases/Show', [
            'purchase' => [
                'id' => $purchase->id,
                'invoice_number' => $purchase->invoice_number,
                'supplier' => $purchase->supplier?->supplier_name,
                'supplier_id' => $purchase->supplier_id,
                'purchase_date' => $purchase->purchase_date->format('d M Y'),
                'status' => $purchase->status,
                'total_cost' => (float) $purchase->total_cost,
                'paid_amount' => (float) $purchase->paid_amount,
                'due_amount' => (float) $purchase->due_amount,
                'notes' => $purchase->notes,
                'received_at' => $purchase->received_at?->format('d M Y, h:i A'),
                'items' => $purchase->items->map(fn ($i) => [
                    'id' => $i->id,
                    'label' => $i->variant->product->name_bn . ($i->variant->size ? " ({$i->variant->size})" : ''),
                    'sku' => $i->variant->sku,
                    'quantity' => $i->quantity,
                    'received' => $i->received_quantity,
                    'remaining' => $i->quantity - $i->received_quantity,
                    'rate' => (float) $i->rate,
                    'line_total' => (float) $i->line_total,
                ])->values(),
                'payments' => $purchase->payments->map(fn ($p) => [
                    'amount' => (float) $p->amount, 'method' => $p->method, 'reference' => $p->reference, 'paid_on' => $p->paid_on->format('d M Y'),
                ])->values(),
            ],
            'can_cancel' => $purchase->items->sum('received_quantity') === 0 && $purchase->status !== 'cancelled',
        ]);
    }

    /** Receives stock. Only the not-yet-received quantity can be added (see PurchaseService). */
    public function receive(Request $request, Purchase $purchase): RedirectResponse
    {
        $data = $request->validate(['receive' => ['required', 'array', 'min:1'], 'receive.*' => ['integer', 'min:0']]);

        try {
            $this->receiving->receive($purchase, $data['receive'], $request->user()->id);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        \App\Services\ActivityLogger::log('purchase.received', $purchase, $data['receive']);

        return back()->with('success', 'স্টক যুক্ত হয়েছে।');
    }

    public function pay(Request $request, Purchase $purchase): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'method' => ['required', 'in:cash,bkash,nagad,bank,other'],
            'reference' => ['nullable', 'string', 'max:100'],
            'paid_on' => ['required', 'date', 'before_or_equal:today'],
        ]);

        return DB::transaction(function () use ($purchase, $data) {
            $purchase = Purchase::whereKey($purchase->id)->lockForUpdate()->first();
            $amount = round((float) $data['amount'], 2);

            if ($purchase->status === 'cancelled') {
                return back()->with('error', 'বাতিল ক্রয়ে পেমেন্ট করা যাবে না।');
            }
            if ($amount > (float) $purchase->due_amount) {
                return back()->with('error', 'পরিশোধের পরিমাণ বকেয়ার চেয়ে বেশি হতে পারে না।');
            }

            PurchasePayment::create([
                'purchase_id' => $purchase->id,
                'amount' => $amount,
                'method' => $data['method'],
                'reference' => $data['reference'] ?? null,
                'paid_on' => $data['paid_on'],
            ]);

            $paid = round((float) $purchase->paid_amount + $amount, 2);
            $purchase->update(['paid_amount' => $paid, 'due_amount' => round((float) $purchase->total_cost - $paid, 2)]);

            return back()->with('success', 'পেমেন্ট রেকর্ড হয়েছে।');
        });
    }

    public function cancel(Purchase $purchase): RedirectResponse
    {
        if ($purchase->items()->where('received_quantity', '>', 0)->exists()) {
            return back()->with('error', 'স্টক যুক্ত হওয়া ক্রয় বাতিল করা যাবে না।');
        }
        $purchase->update(['status' => 'cancelled']);

        return back()->with('success', 'ক্রয় বাতিল করা হয়েছে।');
    }
}
