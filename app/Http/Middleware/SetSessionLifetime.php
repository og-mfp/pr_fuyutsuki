<?php

namespace App\Http\Middleware;

use App\Services\SettingsService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class SetSessionLifetime
{
    public function handle(Request $request, Closure $next): Response
    {
        try {
            config(['session.lifetime' => app(SettingsService::class)->get('authentication.session_idle_timeout_minutes')]);
        } catch (Throwable) {
            // Setup routes must reach their safe installation-state guard during a database outage.
        }

        return $next($request);
    }
}
