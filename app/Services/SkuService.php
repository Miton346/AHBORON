<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Str;

class SkuService
{
    public function productSku(?string $requested, string $name): string
    {
        if ($requested) {
            return strtoupper(trim($requested));
        }
        $base = config('shop.sku_prefix') . '-' . strtoupper(Str::substr(Str::slug($name, ''), 0, 3) ?: 'PRD');

        do {
            $sku = $base . '-' . strtoupper(Str::random(4));
        } while (Product::where('sku', $sku)->exists() || ProductVariant::where('sku', $sku)->exists());

        return $sku;
    }

    public function variantSku(string $productSku, ?string $size): string
    {
        $suffix = $size ? strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $size)) : 'STD';

        return $productSku . '-' . $suffix;
    }

    public function uniqueSlug(string $source, string $table, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: Str::random(6);
        $slug = $base;
        $i = 2;

        while (\DB::table($table)->where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = $base . '-' . $i++;
        }

        return $slug;
    }
}
