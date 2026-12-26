<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\District;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\Supplier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupplierController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:suppliers.view')->only(['index', 'show']);
        $this->middleware('permission:suppliers.manage')->except(['index', 'show']);
    }

    public function index(Request $request): Response
    {
        $query = Supplier::with('district:id,name_bn')->orderBy('supplier_name');

        if ($q = trim($request->string('q')->toString())) {
            $query->where(fn ($w) => $w->where('supplier_name', 'like', "%{$q}%")
                ->orWhere('business_name', 'like', "%{$q}%")->orWhere('mobile', 'like', "%{$q}%"));
        }

        $purchases = Purchase::where('status', '!=', 'cancelled');

        return Inertia::render('Admin/Suppliers/Index', [
            'suppliers' => $query->paginate(20)->withQueryString()->through(fn (Supplier $s) => [
                'id' => $s->id,
                'supplier_name' => $s->supplier_name,
                'business_name' => $s->business_name,
                'contact_person' => $s->contact_person,
                'mobile' => $s->mobile,
                'district' => $s->district?->name_bn,
                'supplier_type' => $s->supplier_type,
                'is_active' => $s->is_active,
                'total_purchase' => (float) $s->purchases()->where('status', '!=', 'cancelled')->sum('total_cost'),
                'outstanding' => $s->outstandingAmount(),
            ]),
            'stats' => [
                'total_suppliers' => Supplier::count(),
                'active_suppliers' => Supplier::where('is_active', true)->count(),
                'total_purchase_amount' => (float) (clone $purchases)->sum('total_cost'),
                'outstanding_payments' => (float) (clone $purchases)->sum('due_amount'),
            ],
            'filters' => $request->only('q'),
            'types' => Supplier::TYPES,
            'districts' => District::orderBy('name_en')->get(['id', 'name_bn']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Supplier::create($this->validated($request));

        return back()->with('success', 'সরবরাহকারী যুক্ত হয়েছে।');
    }

    public function show(Supplier $supplier): Response
    {
        $purchases = $supplier->purchases()->latest('purchase_date')->limit(50)->get()->map(fn (Purchase $p) => [
            'id' => $p->id, 'invoice_number' => $p->invoice_number, 'purchase_date' => $p->purchase_date->format('d M Y'),
            'total_cost' => (float) $p->total_cost, 'paid_amount' => (float) $p->paid_amount,
            'due_amount' => (float) $p->due_amount, 'status' => $p->status,
        ]);

        return Inertia::render('Admin/Suppliers/Show', [
            'supplier' => [
                'id' => $supplier->id,
                'supplier_name' => $supplier->supplier_name,
                'business_name' => $supplier->business_name,
                'contact_person' => $supplier->contact_person,
                'mobile' => $supplier->mobile,
                'whatsapp' => $supplier->whatsapp,
                'email' => $supplier->email,
                'district_id' => $supplier->district_id,
                'district' => $supplier->district?->name_bn,
                'address' => $supplier->address,
                'supplier_type' => $supplier->supplier_type,
                'product_categories' => $supplier->product_categories ?? [],
                'payment_terms' => $supplier->payment_terms,
                'notes' => $supplier->notes,
                'is_active' => $supplier->is_active,
                'outstanding' => $supplier->outstandingAmount(),
                'total_purchase' => (float) $supplier->purchases()->where('status', '!=', 'cancelled')->sum('total_cost'),
            ],
            'purchases' => $purchases,
            'products' => Product::where('supplier_id', $supplier->id)->get(['id', 'name_bn', 'sku'])
                ->map(fn ($p) => ['id' => $p->id, 'name' => $p->name_bn, 'sku' => $p->sku]),
            'types' => Supplier::TYPES,
            'districts' => District::orderBy('name_en')->get(['id', 'name_bn']),
        ]);
    }

    public function update(Request $request, Supplier $supplier): RedirectResponse
    {
        $supplier->update($this->validated($request));

        return back()->with('success', 'সরবরাহকারীর তথ্য আপডেট হয়েছে।');
    }

    public function destroy(Supplier $supplier): RedirectResponse
    {
        if ($supplier->purchases()->exists()) {
            $supplier->update(['is_active' => false]);

            return back()->with('success', 'ক্রয়ের ইতিহাস থাকায় সরবরাহকারীকে নিষ্ক্রিয় করা হয়েছে।');
        }
        $supplier->delete();

        return redirect()->route('admin.suppliers.index')->with('success', 'সরবরাহকারী মুছে ফেলা হয়েছে।');
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'supplier_name' => ['required', 'string', 'max:150'],
            'business_name' => ['nullable', 'string', 'max:150'],
            'contact_person' => ['nullable', 'string', 'max:120'],
            'mobile' => ['nullable', 'regex:/^(\+?880|0)1[3-9]\d{8}$/'],
            'whatsapp' => ['nullable', 'regex:/^(\+?880|0)1[3-9]\d{8}$/'],
            'email' => ['nullable', 'email', 'max:150'],
            'district_id' => ['nullable', 'exists:districts,id'],
            'address' => ['nullable', 'string', 'max:400'],
            'supplier_type' => ['required', 'in:' . implode(',', array_keys(Supplier::TYPES))],
            'product_categories' => ['nullable', 'array', 'max:20'],
            'product_categories.*' => ['string', 'max:60'],
            'payment_terms' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ], ['mobile.regex' => 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন।', 'whatsapp.regex' => 'সঠিক হোয়াটসঅ্যাপ নম্বর দিন।']);

        $data['is_active'] = $request->boolean('is_active', true);

        return $data;
    }
}
