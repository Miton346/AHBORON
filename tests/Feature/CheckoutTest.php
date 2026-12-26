<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\District;
use App\Models\DeliveryZone;
use App\Models\Division;
use App\Models\Product;
use App\Models\ProductVariant;
use Database\Seeders\BangladeshLocationSeeder;
use Database\Seeders\DeliveryZoneSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    private ProductVariant $variant;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([BangladeshLocationSeeder::class, DeliveryZoneSeeder::class]);

        $category = Category::create(['name_en' => 'Shirts', 'name_bn' => 'শার্ট', 'slug' => 'shirts', 'group' => 'men']);
        $product = Product::create([
            'name_en' => 'Shirt', 'name_bn' => 'শার্ট', 'slug' => 'shirt', 'sku' => 'AHB-SH-1',
            'category_id' => $category->id, 'regular_price' => 1000, 'status' => 'active',
        ]);
        $this->variant = ProductVariant::create([
            'product_id' => $product->id, 'size' => 'M', 'sku' => 'AHB-SH-1-M', 'stock_quantity' => 5,
        ]);
    }

    public function test_checkout_derives_delivery_zone_from_district_and_reduces_stock(): void
    {
        $dhaka = District::where('slug', 'dhaka')->first();

        $this->post('/cart/items', ['product_variant_id' => $this->variant->id, 'quantity' => 2]);

        $response = $this->post('/checkout', [
            'customer_name' => 'Test Customer',
            'mobile' => '01712345678',
            'district_id' => $dhaka->id,
            'full_address' => 'House 1, Road 2, Dhanmondi',
            'payment_method' => 'cod',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('orders', [
            'delivery_zone_id' => DeliveryZone::where('name', 'Inside Dhaka')->value('id'),
            'delivery_charge' => 60,
            'total' => 2060,
        ]);
        $this->assertSame(3, $this->variant->fresh()->stock_quantity);
    }

    public function test_checkout_rejects_mobile_payment_without_transaction_id(): void
    {
        $dhaka = District::where('slug', 'dhaka')->first();
        $this->post('/cart/items', ['product_variant_id' => $this->variant->id, 'quantity' => 1]);

        $this->post('/checkout', [
            'customer_name' => 'Test', 'mobile' => '01712345678', 'district_id' => $dhaka->id,
            'full_address' => 'Address line', 'payment_method' => 'bkash', 'sender_number' => '01712345678',
        ])->assertSessionHasErrors('transaction_id');
    }

    public function test_order_cannot_exceed_stock(): void
    {
        $dhaka = District::where('slug', 'dhaka')->first();
        $this->post('/cart/items', ['product_variant_id' => $this->variant->id, 'quantity' => 5]);
        $this->variant->update(['stock_quantity' => 1]);

        $this->post('/checkout', [
            'customer_name' => 'Test', 'mobile' => '01712345678', 'district_id' => $dhaka->id,
            'full_address' => 'Address line', 'payment_method' => 'cod',
        ])->assertSessionHas('error');

        $this->assertSame(1, $this->variant->fresh()->stock_quantity);
    }
}
