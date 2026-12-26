<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Services\SkuService;
use App\Services\StorefrontCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BrandController extends Controller
{
    public function __construct(private SkuService $skus)
    {
        $this->middleware('permission:brands.view')->only('index');
        $this->middleware('permission:brands.manage')->except('index');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Brands/Index', [
            'brands' => Brand::orderBy('name')->get(['id', 'name', 'slug', 'is_active']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:120', 'unique:brands,name'], 'is_active' => ['boolean']]);
        Brand::create([
            'name' => $data['name'],
            'slug' => $this->skus->uniqueSlug($data['name'], 'brands'),
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('success', 'ব্র্যান্ড যুক্ত হয়েছে।');
    }

    public function update(Request $request, Brand $brand): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120', 'unique:brands,name,' . $brand->id],
            'is_active' => ['boolean'],
        ]);
        $brand->update([
            'name' => $data['name'],
            'slug' => $this->skus->uniqueSlug($data['name'], 'brands', $brand->id),
            'is_active' => $request->boolean('is_active'),
        ]);
        StorefrontCache::flush();

        return back()->with('success', 'ব্র্যান্ড আপডেট হয়েছে।');
    }

    public function destroy(Brand $brand): RedirectResponse
    {
        if ($brand->id && \App\Models\Product::where('brand_id', $brand->id)->exists()) {
            return back()->with('error', 'এই ব্র্যান্ডের পণ্য আছে। বরং ব্র্যান্ডটি নিষ্ক্রিয় করুন।');
        }
        $brand->delete();

        return back()->with('success', 'ব্র্যান্ড মুছে ফেলা হয়েছে।');
    }
}
