<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class CollectionController extends Controller
{
    /** Collection pages shown in the top navigation. Hero images live in public/assets/images/banners. */
    private const PAGES = [
        'men' => [
            'title' => 'Men',
            'description' => 'Premium shirts, panjabi, jackets and everyday essentials for men.',
            'hero' => ['/assets/images/banners/banner-1.jpg', '/assets/images/banners/banner-2.jpg', '/assets/images/banners/banner-4.jpg', '/assets/images/banners/banner-6.jpg'],
        ],
        'women' => [
            'title' => 'Women',
            'description' => 'Sarees, kurti and elegant everyday wear for women.',
            'hero' => ['/assets/images/banners/women-1.jpg', '/assets/images/banners/women-2.jpg'],
        ],
        'lifestyle' => [
            'title' => 'Lifestyle',
            'description' => 'Bags, wallets, watches and accessories for your everyday style.',
            'hero' => ['/assets/images/banners/banner-3.jpg'],
        ],
        'new-arrivals' => [
            'title' => 'New Arrivals',
            'description' => 'The latest pieces from AHBORON.',
            'hero' => ['/assets/images/banners/banner-7.jpg'],
        ],
    ];

    public function show(string $page): Response
    {
        $config = self::PAGES[$page] ?? abort(404);

        $query = Product::query()->where('status', 'active')->with(['images', 'variants']);

        if ($page !== 'new-arrivals') {
            // Match categories by their group (men, women, lifestyle) or by a category with the same slug.
            $ids = Category::where('is_active', true)
                ->where(fn ($q) => $q->where('group', $page)->orWhere('slug', $page))
                ->pluck('id');

            $query->where(fn ($q) => $q->whereIn('category_id', $ids)
                ->orWhereHas('category', fn ($c) => $c->whereIn('parent_id', $ids)));
        }

        $query->orderByDesc('created_at');

        $hero = collect($config['hero'])->map(fn (string $image, int $i) => [
            'id' => "{$page}-{$i}",
            'image' => $image,
            'plain' => true,
            'link' => '/products',
            'title' => $config['title'],
        ])->values();

        return Inertia::render('Frontend/Collection', [
            'title' => $config['title'],
            'description' => $config['description'],
            'hero' => $hero,
            'products' => $query->paginate(12)->withQueryString()->through(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name_en ?: $p->name_bn,
                'slug' => $p->slug,
                'price' => $p->currentPrice(),
                'regular_price' => (float) $p->regular_price,
                'image' => optional($p->images->firstWhere('is_primary', true) ?? $p->images->first())->path,
                'in_stock' => $p->variants->sum('stock_quantity') > 0,
            ]),
        ]);
    }
}
