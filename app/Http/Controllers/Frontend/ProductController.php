<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Product::query()->where('status', 'active')->with(['images', 'variants']);

        if ($category = $request->string('category')->toString()) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category)
                ->orWhereIn('parent_id', Category::where('slug', $category)->pluck('id')));
        }
        if ($search = trim($request->string('q')->toString())) {
            $query->where(fn ($q) => $q->where('name_bn', 'like', "%{$search}%")
                ->orWhere('name_en', 'like', "%{$search}%")->orWhere('sku', 'like', "%{$search}%"));
        }

        $sort = match ($request->string('sort')->toString()) {
            'price_asc' => ['regular_price', 'asc'],
            'price_desc' => ['regular_price', 'desc'],
            default => ['created_at', 'desc'],
        };
        $query->orderBy(...$sort);

        if ($request->boolean('sale')) {
            $query->whereNotNull('sale_price')->whereColumn('sale_price', '<', 'regular_price');
        }

        return Inertia::render('Frontend/Products/Index', [
            'products' => $query->paginate(12)->withQueryString()->through(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name_en ?: $p->name_bn,
                'slug' => $p->slug,
                'price' => $p->currentPrice(),
                'regular_price' => (float) $p->regular_price,
                'image' => optional($p->images->firstWhere('is_primary', true) ?? $p->images->first())->path,
                'in_stock' => $p->variants->sum('stock_quantity') > 0,
            ]),
            'filters' => $request->only(['category', 'q', 'sort']),
            'categories' => Category::where('is_active', true)->whereNull('parent_id')->get(['slug', 'name_bn', 'name_en', 'group']),
        ]);
    }

    public function show(Request $request, string $slug): Response
    {
        $product = Product::where('slug', $slug)->where('status', 'active')
            ->with(['images', 'variants', 'category', 'reviews'])->firstOrFail();

        $product->increment('views');

        $related = Product::where('status', 'active')->where('category_id', $product->category_id)
            ->whereKeyNot($product->id)->with('images')->limit(4)->get()
            ->map(fn (Product $p) => [
                'id' => $p->id, 'name' => $p->name_en ?: $p->name_bn, 'slug' => $p->slug, 'price' => $p->currentPrice(),
                'image' => optional($p->images->first())->path,
            ]);

        return Inertia::render('Frontend/Products/Show', [
            'product' => [
                'id' => $product->id,
                'name' => $product->name_en ?: $product->name_bn,
                'sku' => $product->sku,
                'description' => $product->description_en ?: $product->description_bn,
                'specifications' => $product->specifications ?? [],
                'price' => $product->currentPrice(),
                'regular_price' => (float) $product->regular_price,
                'rating' => round((float) $product->reviews->avg('rating'), 1),
                'review_count' => $product->reviews->count(),
                'in_wishlist' => $request->user()
                    ? \App\Models\Wishlist::where('user_id', $request->user()->id)->where('product_id', $product->id)->exists()
                    : false,
                'category' => $product->category->name_en ?: $product->category->name_bn,
                'category_slug' => $product->category->slug,
                'images' => $product->images->map(fn ($i) => ['path' => $i->path, 'alt' => $i->alt_text])->values(),
                'variants' => $product->variants->map(fn ($v) => [
                    'id' => $v->id, 'size' => $v->size, 'stock' => $v->stock_quantity,
                ])->values(),
                'reviews' => $product->reviews->map(fn ($r) => [
                    'name' => $r->reviewer_name, 'rating' => $r->rating, 'body' => $r->body,
                ])->values(),
            ],
            'related' => $related,
        ]);
    }
}
