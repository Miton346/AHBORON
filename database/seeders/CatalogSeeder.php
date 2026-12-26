<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\InventoryService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Loads the 24 categories and the product catalogue. Safe to run more than once:
 * categories match on slug and products match on SKU, so nothing is duplicated.
 * Products have no photos; admins upload each product's own images in the admin panel.
 */
class CatalogSeeder extends Seeder
{
    private const SIZE_SETS = [
        'S5' => ['S', 'M', 'L', 'XL', 'XXL'],
        'P4' => ['M', 'L', 'XL', 'XXL'],
        'J5' => ['30', '32', '34', '36', '38'],
        'T4' => ['S', 'M', 'L', 'XL'],
        'M5' => ['S', 'M', 'L', 'XL', 'XXL'],
        '32-40' => ['32', '34', '36', '38', '40'],
        'F' => ['Free Size'],
        'U' => [null],
    ];

    public function run(): void
    {
        $categories = require __DIR__ . '/data/categories.php';
        foreach ($categories as $i => $c) {
            Category::updateOrCreate(
                ['slug' => $c['slug']],
                ['group' => $c['group'], 'name_en' => $c['name_en'], 'name_bn' => $c['name_bn'], 'sort_order' => $i + 1, 'is_active' => true],
            );
        }

        $inventory = app(InventoryService::class);
        $products = require __DIR__ . '/data/products.php';

        foreach ($products as $i => $row) {
            [$catSlug, $nameEn, $nameBn, $regular, $sale, $sizeKey, $descBn, $specText] = $row;

            $category = Category::where('slug', $catSlug)->firstOrFail();
            $sku = 'AHB-' . strtoupper(substr(str_replace('-', '', $catSlug), 0, 3)) . '-' . str_pad((string) ($i + 1), 3, '0', STR_PAD_LEFT);

            $product = Product::updateOrCreate(
                ['sku' => $sku],
                [
                    'name_en' => $nameEn,
                    'name_bn' => $nameBn,
                    'slug' => Str::slug($nameEn),
                    'category_id' => $category->id,
                    'description_bn' => $descBn,
                    'specifications' => $this->parseSpecs($specText),
                    'regular_price' => $regular,
                    'sale_price' => $sale < $regular ? $sale : null,
                    'status' => 'active',
                    'is_new_arrival' => $i < 30,
                    'is_trending' => $i % 5 === 0,
                    'is_best_seller' => $i % 7 === 0,
                    'is_featured' => $i % 9 === 0,
                    'meta_title' => $nameBn,
                    'meta_description' => Str::limit($descBn, 150),
                ],
            );

            foreach (self::SIZE_SETS[$sizeKey] as $k => $size) {
                $variantSku = $sku . '-' . strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $size ?? 'STD'));
                $variant = ProductVariant::updateOrCreate(
                    ['product_id' => $product->id, 'size' => $size],
                    ['sku' => $variantSku, 'low_stock_threshold' => 5],
                );

                // Starting stock is recorded as an adjustment so it appears in the movement history.
                if ($variant->wasRecentlyCreated) {
                    $inventory->adjust($variant, 6 + (($i * 7 + $k * 3) % 18), 'adjustment', ProductVariant::class, $variant->id, 'Opening stock');
                }
            }
        }

        $this->command?->info(count($products) . ' products and ' . count($categories) . ' categories loaded.');
    }

    /** "Label: value|Label: value" → [['label' => ..., 'value' => ...], ...] */
    private function parseSpecs(string $text): array
    {
        return collect(explode('|', $text))->map(function ($pair) {
            [$label, $value] = array_pad(array_map('trim', explode(':', $pair, 2)), 2, '');

            return ['label' => $label, 'value' => $value];
        })->filter(fn ($s) => $s['label'] !== '')->values()->all();
    }
}
