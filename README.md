# AHBORON – Build Status and Setup

## Phase status
| Phase | Scope | Status |
|---|---|---|
| 1 | Architecture, Laravel setup, database, models, services, seeders | Done (source; not yet run against MySQL) |
| 2 | Premium storefront: header, footer, service row, homepage sections, banners | Done (source; React compiles) |
| 3 | Product listing, search, filters, product details page | Done (source) |
| 4 | Session/user cart, Bangladesh checkout, order placement, receipt and tracking | Done (source) |
| 5 | Admin: live dashboard, orders list/detail, status changes with restock, payment verification, courier/tracking, A4 invoice and thermal receipt PDFs (Bengali font bundled) | Done (source; not run against MySQL/dompdf) |
| 6 | Admin: products (variants, specs, images, flags, duplicate, archive), categories, brands, banners, homepage builder, website settings with logo and announcement | Done (source; not run) |
| 7 | Admin: suppliers (profile, purchase history, outstanding), purchase orders with partial receiving and supplier payments, inventory with damage and count adjustments and movement log | Done (source; not run) |
| 8 | Customers (orders, spend, suspend, notes), payments (verified/pending totals, partial refunds), delivery zones (district mapping, charges, CSV upazila import, dispatch queue), coupons | Done (source; not run) |
| 9 | Reports (sales, products, categories, suppliers, inventory, payments, profit & loss) with date filters and CSV export; staff and roles; activity log; security headers; sitemap; daily database backup command; feature tests | Done (source; not run) |
| 10 | Deployment files: Nginx, Apache .htaccess, queue worker, cron, HOSTING.md with go-live checklist | Done (source; not run) |

## Requirements
- PHP 8.2+ (8.3 recommended): mbstring, xml, curl, zip, pdo_mysql, gd
- Composer 2, Node.js 20+, npm
- MySQL 8.0+ or MariaDB 10.6+

## Installation
1. `composer install`
2. `cp .env.example .env` then `php artisan key:generate`
3. Set `DB_*`, `APP_URL`, and `ADMIN_EMAIL` / `ADMIN_PASSWORD` (12+ characters) in `.env`.
4. `php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"`
5. `php artisan session:table` and `php artisan cache:table` and `php artisan queue:table` if your migration set needs them (the schema already includes them).
6. `php artisan migrate`
7. `php artisan db:seed`
8. `npm install && npm run build`
9. `php artisan storage:link`
10. `php artisan serve`, then open http://localhost:8000

## Important notes
- All stock changes go through `InventoryService`, which locks rows and writes `stock_movements`.
- Checkout totals are recalculated on the server. The browser's totals are never trusted.
- Guests can view only the receipts for orders placed in their own session.
- bKash and Nagad are manual verification only. Orders show “যাচাই অপেক্ষমাণ” until an admin verifies them.
- Upazilas are not seeded. Import the verified list before the checkout upazila selector is used.
- Product photos are not included. Upload real product images through the admin panel (Phase 5). Placeholders show “ছবি শীঘ্রই আসছে” until then.
- The cart count in the header uses the database cart. The guest cart is merged into the user cart on login via `CartService::mergeGuestCartInto()`; that call still needs to be added to `AuthController::login`.

## Admin sidebar
The sidebar lists all 23 modules. Modules still pending show a phase number and are disabled. They are not hidden.

After running the seeders, run `php artisan storage:link` so uploaded product images appear on the storefront.

## PDFs
Invoices and receipts use dompdf with the bundled Noto Sans Bengali font (`resources/fonts`, OFL license). Check the rendering of Bangla text on your machine before printing in bulk.

## Delivery zone rules
- The delivery zone is derived from the customer's district on the server. A district that is not in any active zone cannot be checked out.
- Upazila CSV import: header `district_en,upazila_en,upazila_bn`. Unknown districts are reported, not guessed.

## Known gaps in Phases 7 to 8
- Courier cost is not recorded, so delivery cost is still 0 in the profit figure.
- Cash-on-delivery is marked paid by an admin after cash is collected (Order page, Verify).
- Refunds are recorded but do not call any payment gateway. Send the money manually and record the reference.

## Phase 9 limits (be aware)
- Excel export is CSV with a UTF-8 BOM, so Excel shows Bangla correctly. Native .xlsx needs maatwebsite/excel, which is listed in composer.json but not yet wired.
- PDF export of reports is not built. Use the print button on the report page.
- Staff roles use the seven roles in config/shop.php. Permissions are seeded by RoleAndPermissionSeeder.

## Tests
Run `php artisan test`. Tests cover admin access rules, checkout totals, zone derivation, stock reduction, and the stock-limit rule. They have not been executed in the build environment.


## Premium design upgrade (current build)
- **Logo:** one official AHBORON logo used in the storefront header and footer, the admin sidebar and header, the invoice, and the receipt. Files: `public/assets/images/logo-horizontal.png` (dark), `logo-horizontal-light.png` (for dark backgrounds), `logo.png` (stacked), and favicon PNGs. Source: generated from the Lora serif (OFL).
- **Buttons:** one premium style set in `resources/css/app.css` (`btn-primary`, `btn-gold`, `btn-outline`, `btn-ghost`). Bengali labels are used on the main actions. Reduced-motion users get no transitions.
- **Hero:** automatic slider (6 seconds, pauses on hover and focus). Slides come only from banners uploaded in the admin panel.
- **Product page:** gallery with thumbnails and zoom, discount badge, ratings and reviews, size guide, stock status, quantity selector, add to cart, buy now, wishlist (signed-in customers), delivery and return information, specifications, related products.
- **Catalogue:** `php artisan db:seed` loads 24 categories and 109 products, each with a unique name, Bangla description, specifications, sizes, SKU, regular price, sale price where applicable, and starting stock. Products have no photos until you upload them.

### Not yet included
- Product photos and campaign banner photography. I cannot source licensed photos. Upload them in the admin panel; until then, products show "ছবি শীঘ্রই আসছে" and the hero shows the brand panel.
- Homepage category cards without an image show as placeholders. Upload a category image in Admin > Categories.
- Visual review on phones and desktop has not been done. Please check the layout on a real device.

## Day-to-day use
- Add a product: Admin > Products > create, then upload photos on the product.
- Replace a photo: Admin > Products > edit.
- Receipt template: resources/views/pdf/receipt.blade.php
- Payment numbers: BKASH_MERCHANT_NUMBER, NAGAD_MERCHANT_NUMBER, ROCKET_MERCHANT_NUMBER
- SMS and courier services are not integrated yet.

## Wasmer
- Required variables: APP_KEY, APP_URL, FILESYSTEM_DISK=public, ADMIN_EMAIL, ADMIN_PASSWORD. Enable MySQL.
- Leave build and install commands off.
- Remove SETUP_TOKEN after the first setup. Running setup again can overwrite product edits.
- Uploaded files may be lost on redeploy. Test this before uploading many photos.

## cPanel shared hosting
1. PHP 8.2+ and a MySQL database.
2. Upload the project outside public_html and point the domain's document root at the `public` folder.
3. Create `.env` from `.env.example`, set APP_DEBUG=false and the database values.
4. Run `composer install --no-dev`, `npm install && npm run build`, `php artisan key:generate`, `php artisan migrate --seed --force`, `php artisan storage:link`.
5. The original public/.htaccess (with hidden-file blocking and security headers) can be restored from git history.

## English storefront and official logo (latest)
- Customer-facing text is English: storefront, product pages, cart, checkout, receipt, account, login and register, static pages, and checkout/auth/cart/wishlist messages.
- Product, category, district and upazila names use the English field first (`name_en`), with Bangla as fallback. Product descriptions use `description_en` first.
- Prices stay in Bangladeshi Taka (৳) with Bangla digits.
- Official logo: `public/assets/images/logo-horizontal.png` (used everywhere, including invoices and receipts). `logo-mark.png` is the hanger mark. Favicons are made from the mark on white.
- Products without a photo show a neutral blush placeholder with the AHBORON mark. Clothing icons are removed.
- Admin panel text is still Bangla. It was not changed in this update.
- Rebuild the frontend after pulling: `npm install && npm run build` (the built files are included in `public/build`).
