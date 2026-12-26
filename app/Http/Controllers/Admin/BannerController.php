<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Services\StorefrontCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BannerController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:banners.view')->only('index');
        $this->middleware('permission:banners.manage')->except('index');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Banners/Index', [
            'banners' => Banner::orderBy('position')->orderBy('sort_order')->get()->map(fn ($b) => [
                'id' => $b->id, 'title' => $b->title, 'image' => $b->image, 'link' => $b->link,
                'position' => $b->position, 'sort_order' => $b->sort_order, 'is_active' => $b->is_active,
                'starts_at' => $b->starts_at?->format('Y-m-d\TH:i'), 'ends_at' => $b->ends_at?->format('Y-m-d\TH:i'),
            ]),
            'positions' => ['hero' => 'হিরো স্লাইডার', 'promo' => 'প্রোমোশনাল ব্যানার'],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request, required: true);
        $data['image'] = $request->file('image')->store('banners', 'public');
        Banner::create($data);
        StorefrontCache::flush();

        return back()->with('success', 'ব্যানার যুক্ত হয়েছে।');
    }

    public function update(Request $request, Banner $banner): RedirectResponse
    {
        $data = $this->validated($request, required: false);
        if ($request->hasFile('image')) {
            Storage::disk('public')->delete($banner->image);
            $data['image'] = $request->file('image')->store('banners', 'public');
        }
        $banner->update($data);
        StorefrontCache::flush();

        return back()->with('success', 'ব্যানার আপডেট হয়েছে।');
    }

    public function destroy(Banner $banner): RedirectResponse
    {
        Storage::disk('public')->delete($banner->image);
        $banner->delete();
        StorefrontCache::flush();

        return back()->with('success', 'ব্যানার মুছে ফেলা হয়েছে।');
    }

    private function validated(Request $request, bool $required): array
    {
        $data = $request->validate([
            'title' => ['nullable', 'string', 'max:191'],
            'link' => ['nullable', 'string', 'max:255'],
            'position' => ['required', 'in:hero,promo'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'image' => [$required ? 'required' : 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        return [
            'title' => $data['title'] ?? null,
            'link' => $data['link'] ?? null,
            'position' => $data['position'],
            'sort_order' => (int) ($data['sort_order'] ?? 0),
            'is_active' => $request->boolean('is_active', true),
            'starts_at' => $data['starts_at'] ?? null,
            'ends_at' => $data['ends_at'] ?? null,
        ];
    }
}
