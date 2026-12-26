<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleAndPermissionSeeder extends Seeder
{
    /** Module permissions. Each admin module maps to a view/manage pair. */
    private const MODULES = [
        'products', 'categories', 'brands', 'suppliers', 'purchases', 'inventory',
        'orders', 'customers', 'payments', 'delivery', 'coupons', 'reviews',
        'reports', 'website', 'banners', 'staff', 'settings', 'activity', 'backups', 'support',
    ];

    public function run(): void
    {
        app()['cache']->forget(config('permission.cache.key'));

        $permissions = [];
        foreach (self::MODULES as $module) {
            $permissions[] = "{$module}.view";
            $permissions[] = "{$module}.manage";
        }
        foreach ($permissions as $name) {
            Permission::findOrCreate($name, 'web');
        }

        // Super Admin gets everything implicitly via Gate::before in AppServiceProvider.
        Role::findOrCreate('super-admin', 'web');

        Role::findOrCreate('admin', 'web')->syncPermissions($permissions);

        Role::findOrCreate('manager', 'web')->syncPermissions(
            collect($permissions)->filter(fn ($p) => ! str_starts_with($p, 'backups') && ! str_starts_with($p, 'staff'))->all()
        );

        Role::findOrCreate('order-manager', 'web')->syncPermissions([
            'orders.view', 'orders.manage', 'payments.view', 'payments.manage', 'customers.view', 'support.view', 'support.manage',
        ]);

        Role::findOrCreate('product-manager', 'web')->syncPermissions([
            'products.view', 'products.manage', 'categories.view', 'categories.manage', 'brands.view', 'brands.manage',
            'banners.view', 'banners.manage', 'website.view', 'website.manage',
        ]);

        Role::findOrCreate('inventory-manager', 'web')->syncPermissions([
            'inventory.view', 'inventory.manage', 'suppliers.view', 'suppliers.manage',
            'purchases.view', 'purchases.manage', 'products.view',
        ]);

        Role::findOrCreate('staff', 'web')->syncPermissions(['orders.view', 'products.view']);
    }
}
