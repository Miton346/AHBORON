<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            Route::get('/setup/{token}', function (string $token) {
                $secret = (string) env('SETUP_TOKEN');
                abort_unless(strlen($secret) >= 16 && hash_equals($secret, $token), 404);
                set_time_limit(0);
                $output = '';
                try {
                    foreach (['migrate', 'db:seed'] as $command) {
                        Artisan::call($command, ['--force' => true]);
                        $output .= Artisan::output();
                    }
                } catch (\Throwable $e) {
                    $output .= "\nERROR: ".$e->getMessage()."\n".$e->getFile().':'.$e->getLine();
                }
                return response($output, 200, ['Content-Type' => 'text/plain']);
            });
        },
    )
    ->withMiddleware(function (Middleware $middleware) {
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
