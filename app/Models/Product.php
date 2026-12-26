<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name_en', 'name_bn', 'slug', 'sku', 'category_id', 'brand_id', 'supplier_id',
        'description_bn', 'description_en', 'specifications', 'regular_price', 'sale_price', 'status',
        'is_featured', 'is_trending', 'is_best_seller', 'is_new_arrival', 'meta_title', 'meta_description',
    ];

    protected function casts(): array
    {
        return [
            'specifications' => 'array',
            'regular_price' => 'decimal:2',
            'sale_price' => 'decimal:2',
            'is_featured' => 'boolean',
            'is_trending' => 'boolean',
            'is_best_seller' => 'boolean',
            'is_new_arrival' => 'boolean',
        ];
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class)->where('is_approved', true);
    }

    /** Effective selling price: the sale price when it is lower than the regular price, otherwise the regular price. */
    public function currentPrice(): float
    {
        $sale = $this->sale_price;

        return ($sale !== null && (float) $sale > 0 && (float) $sale < (float) $this->regular_price)
            ? (float) $sale
            : (float) $this->regular_price;
    }

    public function totalStock(): int
    {
        return (int) $this->variants()->sum('stock_quantity');
    }
}
