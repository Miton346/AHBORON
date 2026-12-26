<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;

/** Clears cached storefront data after any admin change so edits appear immediately. */
class StorefrontCache
{
    public static function flush(): void
    {
        Cache::forget('storefront.home');
        Cache::forget('storefront.layout');
    }
}
