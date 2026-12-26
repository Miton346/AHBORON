<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Only staff accounts may enter /admin. Module-level access is enforced
 * separately with Spatie permissions on each controller route.
 */
class EnsureAdminAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isStaff() || $user->status !== 'active') {
            abort(403, 'Admin access denied.');
        }

        return $next($request);
    }
}
