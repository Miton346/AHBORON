<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Supplier extends Model
{
    use SoftDeletes;

    public const TYPES = [
        'local_clothing_manufacturer' => 'Local Clothing Manufacturer',
        'wholesale_supplier' => 'Wholesale Supplier',
        'garments_factory' => 'Garments Factory',
        'fashion_accessories_supplier' => 'Fashion Accessories Supplier',
        'importer' => 'Importer',
        'distributor' => 'Distributor',
    ];

    protected $fillable = [
        'supplier_name', 'business_name', 'contact_person', 'mobile', 'whatsapp', 'email',
        'district_id', 'address', 'supplier_type', 'product_categories', 'payment_terms', 'notes', 'is_active',
    ];

    protected function casts(): array
    {
        return ['product_categories' => 'array', 'is_active' => 'boolean'];
    }

    public function district()
    {
        return $this->belongsTo(District::class);
    }

    public function products()
    {
        return $this->hasMany(Product::class);
    }

    public function purchases()
    {
        return $this->hasMany(Purchase::class);
    }

    /** Sum of amounts still owed to this supplier across all purchases. */
    public function outstandingAmount(): float
    {
        return (float) $this->purchases()->whereNotIn('status', ['cancelled'])->sum('due_amount');
    }
}
