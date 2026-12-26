<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Category;
use App\Services\InventoryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\TestCase;

class InventoryServiceTest extends TestCase
{
    use RefreshDatabase;

    private function variant(int $stock = 5): ProductVariant
    {
        $category = Category::create([
            'name_en' => 'Shirts', 'name_bn' => 'শার্ট', 'slug' => 'shirts', 'group' => 'men',
        ]);
        $product = Product::create([
            'name_en' => 'Test Shirt', 'name_bn' => 'টেস্ট শার্ট', 'slug' => 'test-shirt', 'sku' => 'AHB-T-001',
            'category_id' => $category->id, 'regular_price' => 1500, 'status' => 'active',
        ]);

        return ProductVariant::create([
            'product_id' => $product->id, 'size' => 'M', 'sku' => 'AHB-T-001-M', 'stock_quantity' => $stock,
        ]);
    }

    public function test_stock_out_reduces_balance_and_records_movement(): void
    {
        $variant = $this->variant(5);

        app(InventoryService::class)->adjust($variant, -2, 'sale_out', 'Order', 1);

        $this->assertSame(3, $variant->fresh()->stock_quantity);
        $this->assertDatabaseHas('stock_movements', ['product_variant_id' => $variant->id, 'balance_after' => 3]);
    }

    public function test_stock_cannot_go_negative(): void
    {
        $variant = $this->variant(1);

        $this->expectException(RuntimeException::class);
        app(InventoryService::class)->adjust($variant, -2, 'sale_out');
    }

    public function test_sale_price_applies_only_when_lower_than_regular(): void
    {
        $variant = $this->variant();
        $product = $variant->product;

        $product->update(['sale_price' => 1200]);
        $this->assertSame(1200.0, $product->fresh()->currentPrice());

        $product->update(['sale_price' => 2000]);
        $this->assertSame(1500.0, $product->fresh()->currentPrice());
    }
}
