<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            // One-time database setup. Remove SETUP_TOKEN from the environment after use.
            \Illuminate\Support\Facades\Route::get('/setup/{token}', function (string $token) {
                $secret = (string) env('SETUP_TOKEN');
                abort_unless(strlen($secret) >= 16 && hash_equals($secret, $token), 404);

                \Illuminate\Support\Facades\Artisan::call('migrate', ['--force' => true]);
                $output = \Illuminate\Support\Facades\Artisan::output();
                \Illuminate\Support\Facades\Artisan::call('db:seed', ['--force' => true]);
                $output .= \Illuminate\Support\Facades\Artisan::output();

                return response($output, 200, ['Content-Type' => 'text/plain']);
            });
        },
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Wasmer terminates HTTPS at its proxy.
        $middleware->trustProxies(at: '*');
        $middleware->web(append: [
            \App\Http\Middleware\SecurityHeaders::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
        $middleware->alias([
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'admin.access' => \App\Http\Middleware\EnsureAdminAccess::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
