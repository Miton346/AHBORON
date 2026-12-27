<?php

/*
|--------------------------------------------------------------------------
| Payment configuration
|--------------------------------------------------------------------------
| bKash and Nagad start in MANUAL mode: the customer submits a transaction
| ID and an admin verifies it. Payments are never marked verified automatically.
| Secret keys are read from .env and are never sent to the frontend.
*/

return [
    'methods' => [
        'cod' => ['label' => 'Cash on Delivery', 'label_bn' => 'ক্যাশ অন ডেলিভারি', 'mode' => 'offline'],
        'bkash' => ['label' => 'bKash', 'label_bn' => 'বিকাশ', 'mode' => 'manual', 'number' => env('BKASH_MERCHANT_NUMBER')],
        'nagad' => ['label' => 'Nagad', 'label_bn' => 'নগদ', 'mode' => 'manual', 'number' => env('NAGAD_MERCHANT_NUMBER')],
    ] + (env('ROCKET_MERCHANT_NUMBER') ? [
        'rocket' => ['label' => 'Rocket', 'label_bn' => 'রকেট', 'mode' => 'manual', 'number' => env('ROCKET_MERCHANT_NUMBER')],
    ] : []),
    'gateway' => [
        'enabled' => false,
        'api_key' => env('PAYMENT_GATEWAY_API_KEY'),
        'secret' => env('PAYMENT_GATEWAY_SECRET'),
    ],
];
