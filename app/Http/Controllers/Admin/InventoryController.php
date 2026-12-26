<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use App\Services\InventoryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class InventoryController extends Controller
{
    public function __construct(private InventoryService $inventory)
    {
        $this->middleware('permission:inventory.view')->only('index');
        $this->middleware('permission:inventory.manage')->only('adjust');
    }

    public function index(Request $request): Response
    {
        $query = ProductVariant::with('product:id,name_bn,sku')->orderBy('stock_quantity');

        if ($q = trim($request->string('q')->toString())) {
            $query->where(fn ($w) => $w->where('sku', 'like', "%{$q}%")
                ->orWhereHas('product', fn ($p) => $p->where('name_bn', 'like', "%{$q}%")));
        }
        if ($request->boolean('low_only')) {
            $query->whereColumn('stock_quantity', '<=', 'low_stock_threshold');
        }

        $base = ProductVariant::query();

        return Inertia::render('Admin/Inventory/Index', [
            'variants' => $query->paginate(25)->withQueryString()->through(fn (ProductVariant $v) => [
                'id' => $v->id,
                'product' => $v->product->name_bn,
                'sku' => $v->sku,
                'size' => $v->size,
                'stock' => $v->stock_quantity,
                'threshold' => $v->low_stock_threshold,
                'low' => $v->isLowStock(),
            ]),
            'stats' => [
                'total_units' => (int) (clone $base)->sum('stock_quantity'),
                'low_stock' => (clone $base)->whereColumn('stock_quantity', '<=', 'low_stock_threshold')->where('stock_quantity', '>', 0)->count(),
                'out_of_stock' => (clone $base)->where('stock_quantity', 0)->count(),
                'variants' => (clone $base)->count(),
            ],
            'movements' => StockMovement::with('variant:id,sku')->latest()->limit(60)->get()->map(fn ($m) => [
                'sku' => $m->variant?->sku,
                'type' => $m->type,
                'change' => $m->quantity_change,
                'balance' => $m->balance_after,
                'note' => $m->note,
                'at' => $m->created_at->format('d M Y, h:i A'),
            ]),
            'filters' => $request->only(['q', 'low_only']),
        ]);
    }

    /** Manual stock corrections: damage (always reduces) or a counted adjustment (either direction). */
    public function adjust(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_variant_id' => ['required', 'exists:product_variants,id'],
            'type' => ['required', 'in:damage,adjustment'],
            'quantity' => ['required', 'integer', 'not_in:0', 'between:-100000,100000'],
            'note' => ['required', 'string', 'max:300'],
        ], ['note.required' => 'কারণ লিখুন।']);

        $change = $data['type'] === 'damage' ? -abs($data['quantity']) : $data['quantity'];

        try {
            $this->inventory->adjust(
                ProductVariant::findOrFail($data['product_variant_id']),
                $change,
                $data['type'],
                null,
                null,
                $data['note'],
                $request->user()->id,
            );
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'স্টক সমন্বয় হয়েছে।');
    }
}
