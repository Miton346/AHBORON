<?php

return [
    'name' => env('APP_NAME', 'AHBORON'),
    'env' => env('APP_ENV', 'production'),
    'debug' => (bool) env('APP_DEBUG', false),
    'url' => env('APP_URL', 'http://localhost'),
    'timezone' => 'Asia/Dhaka',
    'locale' => env('APP_LOCALE', 'bn'),
    'fallback_locale' => env('APP_FALLBACK_LOCALE', 'en'),
    'faker_locale' => 'bn_BD',
    'cipher' => 'AES-256-CBC',
    'key' => env('APP_KEY'),
    'previous_keys' => [],
    'maintenance' => ['driver' => 'file'],
    'currency' => [
        'code' => 'BDT',
        'symbol' => env('APP_CURRENCY_SYMBOL', '৳'),
    ],
];
