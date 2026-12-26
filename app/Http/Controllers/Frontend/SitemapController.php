<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Support\Facades\Cache;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $xml = Cache::remember('storefront.sitemap', 3600, function () {
            $urls = [url('/')];
            Category::where('is_active', true)->get(['slug'])->each(fn ($c) => $urls[] = url("/products?category={$c->slug}"));
            Product::where('status', 'active')->get(['slug', 'updated_at'])
                ->each(fn ($p) => $urls[] = url("/products/{$p->slug}"));

            $items = collect($urls)->map(fn ($u) => '  <url><loc>' . htmlspecialchars($u, ENT_XML1) . '</loc></url>')->implode("\n");

            return '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
                . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n" . $items . "\n</urlset>";
        });

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }
}
