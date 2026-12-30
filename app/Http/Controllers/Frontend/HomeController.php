<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Category;
use App\Models\HomepageSection;
use App\Models\Product;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $data = Cache::remember('storefront.home.v3', 300, function () {
            $now = now();
            $bannersFor = fn (string $position) => Banner::where('position', $position)
                ->where('is_active', true)
                ->where(fn ($w) => $w->whereNull('starts_at')->orWhere('starts_at', '<=', $now))
                ->where(fn ($w) => $w->whereNull('ends_at')->orWhere('ends_at', '>=', $now))
                ->orderBy('sort_order')
                ->get(['id', 'title', 'image', 'link'])
                ->map(fn ($b) => ['id' => $b->id, 'title' => $b->title, 'image' => $b->image, 'link' => $b->link])
                ->values();

            return [
                'layout' => HomepageSection::where('is_visible', true)->orderBy('sort_order')
                    ->get(['key', 'title_en', 'title_bn'])
                    ->map(fn ($s) => ['key' => $s->key, 'title' => $s->title_en ?: $s->title_bn])->values(),
                'banners' => [
                    'hero' => $bannersFor('hero'),
                    'promo' => $bannersFor('promo'),
                ],
                'categories' => Category::where('is_active', true)->whereNull('parent_id')
                    ->orderBy('sort_order')->get(['id', 'name_bn', 'name_en', 'slug', 'group', 'image'])->values(),
                'themed' => Category::where('is_active', true)->get(['id', 'group'])->groupBy('group')
                    ->map(fn ($cats, $group) => [
                        'group' => $group,
                        'products' => $this->cards(Product::whereIn('category_id', $cats->pluck('id'))),
                    ])->values(),
                'sections' => [
                    'trending' => $this->cards(Product::where('is_trending', true)),
                    'new_arrivals' => $this->cards(Product::where('is_new_arrival', true)),
                    'best_sellers' => $this->cards(Product::where('is_best_seller', true)),
                    'featured' => $this->cards(Product::where('is_featured', true)),
                ],
            ];
        });

        return Inertia::render('Frontend/Home', $data + [
            'reviews' => \App\Models\Review::where('is_approved', true)->latest()->limit(10)->get(['id', 'reviewer_name', 'rating', 'body']),
        ]);
    }

    private function cards($query)
    {
        return $query->where('status', 'active')->with('images')->latest()->limit(8)->get()
            ->map(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name_en ?: $p->name_bn,
                'slug' => $p->slug,
                'price' => $p->currentPrice(),
                'regular_price' => (float) $p->regular_price,
                'image' => optional($p->images->firstWhere('is_primary', true) ?? $p->images->first())->path,
                'in_stock' => $p->totalStock() > 0,
            ])->values();
    }
}
