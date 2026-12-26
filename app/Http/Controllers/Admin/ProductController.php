<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Services\InventoryService;
use App\Services\SkuService;
use App\Services\StorefrontCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class ProductController extends Controller
{
    public function __construct(private InventoryService $inventory, private SkuService $skus)
    {
        $this->middleware('permission:products.view')->only(['index', 'edit']);
        $this->middleware('permission:products.manage')->only(['create', 'store', 'update', 'destroy', 'duplicate', 'uploadImage', 'deleteImage', 'primaryImage', 'toggleFlag']);
    }

    public function index(Request $request): Response
    {
        $query = Product::query()->with(['category:id,name_bn', 'images', 'variants'])->latest();

        if ($q = trim($request->string('q')->toString())) {
            $query->where(fn ($w) => $w->where('name_bn', 'like', "%{$q}%")->orWhere('name_en', 'like', "%{$q}%")->orWhere('sku', 'like', "%{$q}%"));
        }
        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }
        if ($cat = $request->integer('category_id')) {
            $query->where('category_id', $cat);
        }

        return Inertia::render('Admin/Products/Index', [
            'products' => $query->paginate(20)->withQueryString()->through(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name_bn,
                'sku' => $p->sku,
                'category' => $p->category?->name_bn,
                'price' => (float) $p->regular_price,
                'sale_price' => $p->sale_price !== null ? (float) $p->sale_price : null,
                'stock' => $p->totalStock(),
                'status' => $p->status,
                'is_featured' => $p->is_featured,
                'image' => optional($p->images->firstWhere('is_primary', true) ?? $p->images->first())->path,
            ]),
            'filters' => $request->only(['q', 'status', 'category_id']),
            'categories' => Category::orderBy('name_bn')->get(['id', 'name_bn']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Products/Form', $this->formData(null));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        $product = DB::transaction(function () use ($data, $request) {
            $sku = $this->skus->productSku($data['sku'] ?? null, $data['name_en'] ?: $data['name_bn']);

            $product = Product::create([
                ...$this->productAttributes($data),
                'sku' => $sku,
                'slug' => $this->skus->uniqueSlug($data['name_en'] ?: $sku, 'products'),
            ]);

            $this->syncVariants($product, $data['variants'] ?? [], $request->user()->id, creating: true);

            return $product;
        });

        StorefrontCache::flush();
        \App\Services\ActivityLogger::log('product.created', $product);

        return redirect()->route('admin.products.edit', $product)->with('success', 'পণ্য তৈরি হয়েছে। এখন ছবি যুক্ত করুন।');
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('Admin/Products/Form', $this->formData($product));
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $this->validated($request, $product);

        DB::transaction(function () use ($product, $data, $request) {
            $product->update([
                ...$this->productAttributes($data),
                'slug' => $this->skus->uniqueSlug($data['name_en'] ?: $product->sku, 'products', $product->id),
            ]);
            $this->syncVariants($product, $data['variants'] ?? [], $request->user()->id, creating: false);
        });

        StorefrontCache::flush();

        \App\Services\ActivityLogger::log('product.updated', $product);

        return back()->with('success', 'পণ্য আপডেট হয়েছে।');
    }

    public function destroy(Product $product): RedirectResponse
    {
        if (DB::table('order_items')->where('product_id', $product->id)->exists()) {
            // Products with order history are archived, never hard-deleted, so receipts stay valid.
            $product->update(['status' => 'inactive']);
            $product->delete();
            StorefrontCache::flush();

            return redirect()->route('admin.products.index')->with('success', 'পণ্যটি অর্ডার ইতিহাসের কারণে আর্কাইভ করা হয়েছে।');
        }

        $product->images->each(fn ($img) => Storage::disk('public')->delete($img->path));
        $product->delete();
        StorefrontCache::flush();

        return redirect()->route('admin.products.index')->with('success', 'পণ্যটি মুছে ফেলা হয়েছে।');
    }

    public function duplicate(Product $product): RedirectResponse
    {
        $copy = DB::transaction(function () use ($product) {
            $product->load(['variants', 'images']);
            $copy = $product->replicate(['sku', 'slug', 'views']);
            $copy->name_en = $product->name_en . ' (Copy)';
            $copy->name_bn = $product->name_bn . ' (কপি)';
            $copy->status = 'draft';
            $copy->sku = $this->skus->productSku(null, $product->name_en ?: $product->sku);
            $copy->slug = $this->skus->uniqueSlug($copy->name_en, 'products');
            $copy->save();

            foreach ($product->variants as $v) {
                ProductVariant::create([
                    'product_id' => $copy->id,
                    'size' => $v->size,
                    'color' => $v->color,
                    'sku' => $this->skus->variantSku($copy->sku, $v->size),
                    'stock_quantity' => 0,
                    'low_stock_threshold' => $v->low_stock_threshold,
                    'price_override' => $v->price_override,
                ]);
            }

            // Images are shared by path, so the copy shows the same photos without duplicating files.
            foreach ($product->images as $img) {
                ProductImage::create([
                    'product_id' => $copy->id, 'path' => $img->path, 'alt_text' => $img->alt_text,
                    'sort_order' => $img->sort_order, 'is_primary' => $img->is_primary,
                ]);
            }

            return $copy;
        });

        StorefrontCache::flush();

        return redirect()->route('admin.products.edit', $copy)->with('success', 'পণ্যটি কপি হয়েছে। স্টক ০ দিয়ে শুরু হয়েছে, এখন সম্পাদনা করুন।');
    }

    public function uploadImage(Request $request, Product $product): RedirectResponse
    {
        $request->validate([
            'images' => ['required', 'array', 'max:8'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        if ($product->images()->count() + count($request->file('images')) > 8) {
            return back()->with('error', 'একটি পণ্যে সর্বোচ্চ ৮টি ছবি যুক্ত করা যাবে।');
        }

        $sort = (int) $product->images()->max('sort_order');
        foreach ($request->file('images') as $file) {
            $path = $file->store("products/{$product->id}", 'public');
            ProductImage::create([
                'product_id' => $product->id,
                'path' => $path,
                'alt_text' => $product->name_bn,
                'sort_order' => ++$sort,
                'is_primary' => ! $product->images()->where('is_primary', true)->exists(),
            ]);
        }

        StorefrontCache::flush();

        return back()->with('success', 'ছবি যুক্ত হয়েছে।');
    }

    public function deleteImage(ProductImage $image): RedirectResponse
    {
        $wasPrimary = $image->is_primary;
        $productId = $image->product_id;
        Storage::disk('public')->delete($image->path);
        $image->delete();

        if ($wasPrimary) {
            ProductImage::where('product_id', $productId)->orderBy('sort_order')->first()?->update(['is_primary' => true]);
        }

        StorefrontCache::flush();

        return back()->with('success', 'ছবি মুছে ফেলা হয়েছে।');
    }

    public function primaryImage(ProductImage $image): RedirectResponse
    {
        DB::transaction(function () use ($image) {
            ProductImage::where('product_id', $image->product_id)->update(['is_primary' => false]);
            $image->update(['is_primary' => true]);
        });

        StorefrontCache::flush();

        return back()->with('success', 'প্রধান ছবি নির্বাচন করা হয়েছে।');
    }

    /** Toggles featured / trending / best seller / new arrival. */
    public function toggleFlag(Request $request, Product $product): RedirectResponse
    {
        $flag = $request->validate(['flag' => ['required', 'in:is_featured,is_trending,is_best_seller,is_new_arrival']])['flag'];
        $product->update([$flag => ! $product->{$flag}]);
        StorefrontCache::flush();

        return back();
    }

    private function formData(?Product $product): array
    {
        $product?->load(['variants', 'images']);

        return [
            'product' => $product ? [
                'id' => $product->id,
                'name_bn' => $product->name_bn,
                'name_en' => $product->name_en,
                'sku' => $product->sku,
                'category_id' => $product->category_id,
                'brand_id' => $product->brand_id,
                'supplier_id' => $product->supplier_id,
                'description_bn' => $product->description_bn,
                'description_en' => $product->description_en,
                'specifications' => $product->specifications ?? [],
                'regular_price' => (float) $product->regular_price,
                'sale_price' => $product->sale_price !== null ? (float) $product->sale_price : null,
                'status' => $product->status,
                'is_featured' => $product->is_featured,
                'is_trending' => $product->is_trending,
                'is_best_seller' => $product->is_best_seller,
                'is_new_arrival' => $product->is_new_arrival,
                'meta_title' => $product->meta_title,
                'meta_description' => $product->meta_description,
                'variants' => $product->variants->map(fn ($v) => [
                    'id' => $v->id, 'size' => $v->size, 'stock_quantity' => $v->stock_quantity,
                    'low_stock_threshold' => $v->low_stock_threshold, 'sku' => $v->sku,
                ])->values(),
                'images' => $product->images->map(fn ($i) => [
                    'id' => $i->id, 'path' => $i->path, 'is_primary' => $i->is_primary,
                ])->values(),
            ] : null,
            'categories' => Category::orderBy('group')->orderBy('name_bn')->get(['id', 'name_bn', 'group']),
            'brands' => Brand::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'suppliers' => \App\Models\Supplier::where('is_active', true)->orderBy('supplier_name')->get(['id', 'supplier_name']),
            'sizes' => ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', '28', '30', '32', '34', '36', '38', '40', '42'],
        ];
    }

    private function validated(Request $request, ?Product $product = null): array
    {
        return $request->validate([
            'name_bn' => ['required', 'string', 'max:191'],
            'name_en' => ['nullable', 'string', 'max:191'],
            'sku' => ['nullable', 'string', 'max:60', 'unique:products,sku' . ($product ? ',' . $product->id : '')],
            'category_id' => ['required', 'exists:categories,id'],
            'brand_id' => ['nullable', 'exists:brands,id'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'description_bn' => ['nullable', 'string', 'max:10000'],
            'description_en' => ['nullable', 'string', 'max:10000'],
            'specifications' => ['nullable', 'array', 'max:30'],
            'specifications.*.label' => ['required_with:specifications.*.value', 'string', 'max:80'],
            'specifications.*.value' => ['required_with:specifications.*.label', 'string', 'max:300'],
            'regular_price' => ['required', 'numeric', 'min:1', 'max:1000000'],
            'sale_price' => ['nullable', 'numeric', 'min:1', 'lt:regular_price'],
            'status' => ['required', 'in:draft,active,inactive'],
            'is_featured' => ['boolean'],
            'is_trending' => ['boolean'],
            'is_best_seller' => ['boolean'],
            'is_new_arrival' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:191'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'variants' => ['nullable', 'array', 'max:20'],
            'variants.*.id' => ['nullable', 'integer'],
            'variants.*.size' => ['nullable', 'string', 'max:20'],
            'variants.*.stock_quantity' => ['required', 'integer', 'min:0', 'max:100000'],
            'variants.*.low_stock_threshold' => ['required', 'integer', 'min:0', 'max:1000'],
        ], [
            'sale_price.lt' => 'বিক্রয় মূল্য নিয়মিত মূল্যের চেয়ে কম হতে হবে।',
            'regular_price.required' => 'নিয়মিত মূল্য দিন।',
        ]);
    }

    private function productAttributes(array $data): array
    {
        return [
            'name_bn' => $data['name_bn'],
            'name_en' => $data['name_en'] ?? $data['name_bn'],
            'category_id' => $data['category_id'],
            'brand_id' => $data['brand_id'] ?? null,
            'supplier_id' => $data['supplier_id'] ?? null,
            'description_bn' => $data['description_bn'] ?? null,
            'description_en' => $data['description_en'] ?? null,
            'specifications' => array_values(array_filter($data['specifications'] ?? [], fn ($s) => ! empty($s['label']))),
            'regular_price' => $data['regular_price'],
            'sale_price' => $data['sale_price'] ?? null,
            'status' => $data['status'],
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'is_trending' => (bool) ($data['is_trending'] ?? false),
            'is_best_seller' => (bool) ($data['is_best_seller'] ?? false),
            'is_new_arrival' => (bool) ($data['is_new_arrival'] ?? false),
            'meta_title' => $data['meta_title'] ?? null,
            'meta_description' => $data['meta_description'] ?? null,
        ];
    }

    /**
     * Creates, updates, and removes size variants. Stock changes go through InventoryService
     * so every change is recorded. A size that has order or purchase history cannot be deleted.
     */
    private function syncVariants(Product $product, array $rows, int $userId, bool $creating): void
    {
        $keep = [];

        foreach ($rows as $row) {
            $size = $row['size'] ?? null;
            $stock = (int) $row['stock_quantity'];

            if (! empty($row['id'])) {
                $variant = ProductVariant::where('product_id', $product->id)->find($row['id']);
                if (! $variant) {
                    continue;
                }
                $variant->update([
                    'size' => $size,
                    'low_stock_threshold' => (int) $row['low_stock_threshold'],
                ]);
                $diff = $stock - $variant->stock_quantity;
                if ($diff !== 0) {
                    $this->inventory->adjust($variant, $diff, 'adjustment', ProductVariant::class, $variant->id, 'Admin stock edit', $userId);
                }
            } else {
                $variant = ProductVariant::create([
                    'product_id' => $product->id,
                    'size' => $size,
                    'sku' => $this->skus->variantSku($product->sku, $size),
                    'stock_quantity' => 0,
                    'low_stock_threshold' => (int) $row['low_stock_threshold'],
                ]);
                if ($stock > 0) {
                    $this->inventory->adjust($variant, $stock, 'adjustment', ProductVariant::class, $variant->id, 'Initial stock', $userId);
                }
            }
            $keep[] = $variant->id;
        }

        $removed = ProductVariant::where('product_id', $product->id)->whereNotIn('id', $keep)->get();
        foreach ($removed as $variant) {
            $inUse = DB::table('order_items')->where('product_variant_id', $variant->id)->exists()
                || DB::table('purchase_items')->where('product_variant_id', $variant->id)->exists()
                || DB::table('cart_items')->where('product_variant_id', $variant->id)->exists();

            if ($inUse) {
                throw new RuntimeException("সাইজ {$variant->size} ব্যবহৃত হয়েছে, তাই মুছে ফেলা যাবে না।");
            }
            $variant->delete();
        }
    }
}
