<?php

use App\Http\Controllers\Frontend\CartController;
use App\Http\Controllers\Frontend\CheckoutController;
use App\Http\Controllers\Frontend\HomeController;
use App\Http\Controllers\Frontend\ProductController;
use App\Http\Controllers\Frontend\ReceiptController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', HomeController::class)->name('home');

Route::get('/products', [ProductController::class, 'index'])->name('products.index');
Route::get('/men', [\App\Http\Controllers\Frontend\CollectionController::class, 'show'])->defaults('page', 'men')->name('collections.men');
Route::get('/women', [\App\Http\Controllers\Frontend\CollectionController::class, 'show'])->defaults('page', 'women')->name('collections.women');
Route::get('/lifestyle', [\App\Http\Controllers\Frontend\CollectionController::class, 'show'])->defaults('page', 'lifestyle')->name('collections.lifestyle');
Route::get('/new-arrivals', [\App\Http\Controllers\Frontend\CollectionController::class, 'show'])->defaults('page', 'new-arrivals')->name('collections.new');
Route::get('/products/{slug}', [ProductController::class, 'show'])->name('products.show');
Route::post('/wishlist/{product}', [\App\Http\Controllers\Frontend\WishlistController::class, 'toggle'])->middleware('auth')->name('wishlist.toggle');

Route::prefix('cart')->name('cart.')->group(function () {
    Route::get('/', [CartController::class, 'show'])->name('show');
    Route::post('/items', [CartController::class, 'add'])->middleware('throttle:60,1')->name('add');
    Route::patch('/items/{item}', [CartController::class, 'update'])->name('update');
    Route::delete('/items/{item}', [CartController::class, 'destroy'])->name('destroy');
});

Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout.show');
Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:10,1')->name('checkout.store');

Route::get('/orders/{orderNumber}', [ReceiptController::class, 'show'])->name('orders.receipt');

Route::get('/sitemap.xml', \App\Http\Controllers\Frontend\SitemapController::class)->name('sitemap');

Route::get('/about', fn () => Inertia::render('Frontend/Static', ['page' => 'about']))->name('about');
Route::get('/contact', fn () => Inertia::render('Frontend/Static', ['page' => 'contact']))->name('contact');

Route::prefix('admin')->middleware(['auth', 'admin.access'])->name('admin.')->group(function () {
    Route::get('/', \App\Http\Controllers\Admin\DashboardController::class)->name('dashboard');

    Route::get('/orders', [\App\Http\Controllers\Admin\OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{order}', [\App\Http\Controllers\Admin\OrderController::class, 'show'])->name('orders.show');
    Route::patch('/orders/{order}/status', [\App\Http\Controllers\Admin\OrderController::class, 'updateStatus'])->name('orders.status');
    Route::patch('/orders/{order}/shipping', [\App\Http\Controllers\Admin\OrderController::class, 'updateShipping'])->name('orders.shipping');
    Route::patch('/payments/{payment}/verify', [\App\Http\Controllers\Admin\OrderController::class, 'verifyPayment'])->name('payments.verify');
    Route::get('/orders/{order}/invoice.pdf', [\App\Http\Controllers\Admin\OrderController::class, 'invoice'])->name('orders.invoice');
    Route::get('/orders/{order}/receipt.pdf', [\App\Http\Controllers\Admin\OrderController::class, 'receipt'])->name('orders.receipt.pdf');

    // Products
    Route::get('/products', [\App\Http\Controllers\Admin\ProductController::class, 'index'])->name('products.index');
    Route::get('/products/create', [\App\Http\Controllers\Admin\ProductController::class, 'create'])->name('products.create');
    Route::post('/products', [\App\Http\Controllers\Admin\ProductController::class, 'store'])->name('products.store');
    Route::get('/products/{product}/edit', [\App\Http\Controllers\Admin\ProductController::class, 'edit'])->name('products.edit');
    Route::patch('/products/{product}', [\App\Http\Controllers\Admin\ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [\App\Http\Controllers\Admin\ProductController::class, 'destroy'])->name('products.destroy');
    Route::post('/products/{product}/duplicate', [\App\Http\Controllers\Admin\ProductController::class, 'duplicate'])->name('products.duplicate');
    Route::post('/products/{product}/images', [\App\Http\Controllers\Admin\ProductController::class, 'uploadImage'])->name('products.images.store');
    Route::delete('/product-images/{image}', [\App\Http\Controllers\Admin\ProductController::class, 'deleteImage'])->name('products.images.destroy');
    Route::patch('/product-images/{image}/primary', [\App\Http\Controllers\Admin\ProductController::class, 'primaryImage'])->name('products.images.primary');
    Route::patch('/products/{product}/flag', [\App\Http\Controllers\Admin\ProductController::class, 'toggleFlag'])->name('products.flag');

    // Catalog
    Route::get('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'index'])->name('categories.index');
    Route::post('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'store'])->name('categories.store');
    Route::post('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'destroy'])->name('categories.destroy');

    Route::get('/brands', [\App\Http\Controllers\Admin\BrandController::class, 'index'])->name('brands.index');
    Route::post('/brands', [\App\Http\Controllers\Admin\BrandController::class, 'store'])->name('brands.store');
    Route::patch('/brands/{brand}', [\App\Http\Controllers\Admin\BrandController::class, 'update'])->name('brands.update');
    Route::delete('/brands/{brand}', [\App\Http\Controllers\Admin\BrandController::class, 'destroy'])->name('brands.destroy');

    // Website
    Route::get('/banners', [\App\Http\Controllers\Admin\BannerController::class, 'index'])->name('banners.index');
    Route::post('/banners', [\App\Http\Controllers\Admin\BannerController::class, 'store'])->name('banners.store');
    Route::post('/banners/{banner}', [\App\Http\Controllers\Admin\BannerController::class, 'update'])->name('banners.update');
    Route::delete('/banners/{banner}', [\App\Http\Controllers\Admin\BannerController::class, 'destroy'])->name('banners.destroy');

    Route::get('/homepage', [\App\Http\Controllers\Admin\HomepageController::class, 'index'])->name('homepage.index');
    Route::patch('/homepage', [\App\Http\Controllers\Admin\HomepageController::class, 'update'])->name('homepage.update');

    Route::get('/settings', [\App\Http\Controllers\Admin\SettingsController::class, 'index'])->name('settings.index');
    Route::post('/settings', [\App\Http\Controllers\Admin\SettingsController::class, 'update'])->name('settings.update');

    // Suppliers, purchases, inventory
    Route::get('/suppliers', [\App\Http\Controllers\Admin\SupplierController::class, 'index'])->name('suppliers.index');
    Route::post('/suppliers', [\App\Http\Controllers\Admin\SupplierController::class, 'store'])->name('suppliers.store');
    Route::get('/suppliers/{supplier}', [\App\Http\Controllers\Admin\SupplierController::class, 'show'])->name('suppliers.show');
    Route::patch('/suppliers/{supplier}', [\App\Http\Controllers\Admin\SupplierController::class, 'update'])->name('suppliers.update');
    Route::delete('/suppliers/{supplier}', [\App\Http\Controllers\Admin\SupplierController::class, 'destroy'])->name('suppliers.destroy');

    Route::get('/purchases', [\App\Http\Controllers\Admin\PurchaseController::class, 'index'])->name('purchases.index');
    Route::get('/purchases/create', [\App\Http\Controllers\Admin\PurchaseController::class, 'create'])->name('purchases.create');
    Route::post('/purchases', [\App\Http\Controllers\Admin\PurchaseController::class, 'store'])->name('purchases.store');
    Route::get('/purchases/{purchase}', [\App\Http\Controllers\Admin\PurchaseController::class, 'show'])->name('purchases.show');
    Route::post('/purchases/{purchase}/receive', [\App\Http\Controllers\Admin\PurchaseController::class, 'receive'])->name('purchases.receive');
    Route::post('/purchases/{purchase}/payments', [\App\Http\Controllers\Admin\PurchaseController::class, 'pay'])->name('purchases.pay');
    Route::post('/purchases/{purchase}/cancel', [\App\Http\Controllers\Admin\PurchaseController::class, 'cancel'])->name('purchases.cancel');

    Route::get('/inventory', [\App\Http\Controllers\Admin\InventoryController::class, 'index'])->name('inventory.index');
    Route::post('/inventory/adjust', [\App\Http\Controllers\Admin\InventoryController::class, 'adjust'])->name('inventory.adjust');

    // Customers, payments, delivery, coupons
    Route::get('/customers', [\App\Http\Controllers\Admin\CustomerController::class, 'index'])->name('customers.index');
    Route::get('/customers/{user}', [\App\Http\Controllers\Admin\CustomerController::class, 'show'])->name('customers.show');
    Route::patch('/customers/{user}', [\App\Http\Controllers\Admin\CustomerController::class, 'update'])->name('customers.update');

    Route::get('/payments', [\App\Http\Controllers\Admin\PaymentController::class, 'index'])->name('payments.index');
    Route::post('/payments/{payment}/refunds', [\App\Http\Controllers\Admin\PaymentController::class, 'refund'])->name('payments.refund');

    Route::get('/delivery', [\App\Http\Controllers\Admin\DeliveryController::class, 'index'])->name('delivery.index');
    Route::patch('/delivery/zones/{zone}', [\App\Http\Controllers\Admin\DeliveryController::class, 'updateZone'])->name('delivery.zones.update');
    Route::post('/delivery/upazilas/import', [\App\Http\Controllers\Admin\DeliveryController::class, 'importUpazilas'])->name('delivery.upazilas.import');

    Route::get('/coupons', [\App\Http\Controllers\Admin\CouponController::class, 'index'])->name('coupons.index');
    Route::post('/coupons', [\App\Http\Controllers\Admin\CouponController::class, 'store'])->name('coupons.store');
    Route::patch('/coupons/{coupon}', [\App\Http\Controllers\Admin\CouponController::class, 'update'])->name('coupons.update');
    Route::delete('/coupons/{coupon}', [\App\Http\Controllers\Admin\CouponController::class, 'destroy'])->name('coupons.destroy');

    // Reports, staff, activity
    Route::get('/reports', [\App\Http\Controllers\Admin\ReportController::class, 'index'])->name('reports.index');
    Route::get('/staff', [\App\Http\Controllers\Admin\StaffController::class, 'index'])->name('staff.index');
    Route::post('/staff', [\App\Http\Controllers\Admin\StaffController::class, 'store'])->name('staff.store');
    Route::patch('/staff/{user}', [\App\Http\Controllers\Admin\StaffController::class, 'update'])->name('staff.update');
    Route::get('/activity', [\App\Http\Controllers\Admin\ActivityLogController::class, 'index'])->name('activity.index');

});

require __DIR__.'/auth.php';

Route::get('/account', function (\Illuminate\Http\Request $request) {
    $user = $request->user();

    return \Inertia\Inertia::render('Frontend/Account', [
        'user' => ['name' => $user->name, 'email' => $user->email],
        'orders' => \App\Models\Order::where('user_id', $user->id)->latest()->limit(30)->get()
            ->map(fn ($o) => ['number' => $o->order_number, 'status' => $o->status, 'total' => (float) $o->total, 'date' => $o->created_at->format('d M Y')]),
    ]);
})->middleware('auth')->name('account');

// Same ownership rule as the receipt page.
Route::get('/orders/{orderNumber}/receipt.pdf', function (\Illuminate\Http\Request $request, string $orderNumber) {
    $order = \App\Models\Order::where('order_number', $orderNumber)->firstOrFail();
    $owns = ($request->user() && $order->user_id === $request->user()->id)
        || in_array($order->order_number, (array) $request->session()->get('guest_orders', []), true);
    abort_unless($owns, 404);

    return app()->call([app(\App\Http\Controllers\Admin\OrderController::class), 'receipt'], ['order' => $order]);
});

// Serves uploaded photos when the host has no public/storage symlink.
\Illuminate\Support\Facades\Route::get('/storage/{path}', function (string $path) {
    $disk = \Illuminate\Support\Facades\Storage::disk('public');
    abort_unless(preg_match('/\.(jpe?g|png|webp|gif)$/i', $path) && ! str_contains($path, '..') && $disk->exists($path), 404);

    return $disk->response($path);
})->where('path', '.*');

Route::prefix('admin')->middleware(['auth', 'admin.access', 'role:super-admin|admin'])->group(function () {
    Route::get('/inbox', fn () => \Inertia\Inertia::render('Admin/Inbox', [
        'reviews' => \App\Models\Review::latest()->limit(50)->get(['id', 'reviewer_name', 'rating', 'body', 'is_approved']),
        'messages' => \App\Models\ContactMessage::latest()->limit(50)->get(['id', 'name', 'mobile', 'body', 'status']),
        'subscribers' => \App\Models\NewsletterSubscriber::latest()->limit(100)->pluck('email'),
    ]));
    Route::patch('/inbox/reviews/{review}', function (\App\Models\Review $review) {
        $review->update(['is_approved' => ! $review->is_approved]);

        return back();
    });
    Route::post('/inbox/cache', function () {
        \Illuminate\Support\Facades\Cache::flush();

        return back()->with('success', 'Cache cleared.');
    });
    Route::get('/inbox/subscribers.csv', fn () => response()->streamDownload(function () {
        $out = fopen('php://output', 'w');
        fputcsv($out, ['email']);
        foreach (\App\Models\NewsletterSubscriber::pluck('email') as $email) {
            // Stop spreadsheet apps from running a value as a formula.
            fputcsv($out, [preg_match('/^[=+\-@]/', $email) ? "'".$email : $email]);
        }
        fclose($out);
    }, 'subscribers.csv'));
});

Route::post('/newsletter', function (\Illuminate\Http\Request $request) {
    $data = $request->validate(['email' => ['required', 'email', 'max:150']]);
    \App\Models\NewsletterSubscriber::firstOrCreate(['email' => strtolower($data['email'])]);

    return back()->with('success', 'Thank you for subscribing!');
})->middleware('throttle:5,1');
