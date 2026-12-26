<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Services\SkuService;
use App\Services\StorefrontCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function __construct(private SkuService $skus)
    {
        $this->middleware('permission:categories.view')->only('index');
        $this->middleware('permission:categories.manage')->except('index');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Categories/Index', [
            'categories' => Category::withCount('products')->orderBy('group')->orderBy('sort_order')->get()->map(fn ($c) => [
                'id' => $c->id, 'name_en' => $c->name_en, 'name_bn' => $c->name_bn, 'slug' => $c->slug,
                'group' => $c->group, 'sort_order' => $c->sort_order, 'is_active' => $c->is_active,
                'parent_id' => $c->parent_id, 'products_count' => $c->products_count, 'image' => $c->image,
            ]),
            'groups' => ['men' => 'পুরুষ', 'women' => 'মহিলা', 'lifestyle' => 'লাইফস্টাইল'],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $data['slug'] = $this->skus->uniqueSlug($data['name_en'] ?: $data['name_bn'], 'categories');
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('categories', 'public');
        }
        Category::create($data);
        StorefrontCache::flush();

        return back()->with('success', 'ক্যাটাগরি যুক্ত হয়েছে।');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $this->validated($request);
        $data['slug'] = $this->skus->uniqueSlug($data['name_en'] ?: $data['name_bn'], 'categories', $category->id);
        if ($request->hasFile('image')) {
            if ($category->image) {
                Storage::disk('public')->delete($category->image);
            }
            $data['image'] = $request->file('image')->store('categories', 'public');
        }
        $category->update($data);
        StorefrontCache::flush();

        return back()->with('success', 'ক্যাটাগরি আপডেট হয়েছে।');
    }

    public function destroy(Category $category): RedirectResponse
    {
        if ($category->products()->exists() || $category->children()->exists()) {
            return back()->with('error', 'এই ক্যাটাগরিতে পণ্য বা সাব-ক্যাটাগরি আছে। আগে সেগুলো সরান।');
        }
        if ($category->image) {
            Storage::disk('public')->delete($category->image);
        }
        $category->delete();
        StorefrontCache::flush();

        return back()->with('success', 'ক্যাটাগরি মুছে ফেলা হয়েছে।');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name_en' => ['nullable', 'string', 'max:120'],
            'name_bn' => ['required', 'string', 'max:120'],
            'group' => ['required', 'in:men,women,lifestyle'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]) + [
            'name_en' => $request->input('name_en') ?: $request->input('name_bn'),
            'sort_order' => (int) $request->input('sort_order', 0),
            'is_active' => $request->boolean('is_active', true),
        ];
    }
}
