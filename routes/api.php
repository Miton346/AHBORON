<?php

use Illuminate\Support\Facades\Route;

Route::middleware('throttle:60,1')->get('/health', fn () => ['status' => 'ok']);
