<?php

return [
    'currency_symbol' => '৳',
    'currency_code' => 'BDT',
    'default_locale' => 'bn',
    'order_prefix' => 'AHB',
    'sku_prefix' => 'AHB',
    'low_stock_threshold' => 5,
    'delivery_zones' => [
        'inside_dhaka' => ['label' => 'Inside Dhaka', 'label_bn' => 'ঢাকার ভিতরে', 'default_fee' => 60],
        'outside_dhaka' => ['label' => 'Outside Dhaka', 'label_bn' => 'ঢাকার বাইরে', 'default_fee' => 120],
    ],
    'order_statuses' => ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
    'couriers' => ['Pathao', 'Steadfast', 'RedX', 'Paperfly', 'Sundarban', 'Sa Paribahan', 'Other'],
    'roles' => ['super-admin', 'admin', 'manager', 'order-manager', 'product-manager', 'inventory-manager', 'staff'],
];
