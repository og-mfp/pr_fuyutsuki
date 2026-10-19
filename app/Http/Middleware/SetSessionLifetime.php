<?php

namespace App\Http\Middleware;

use App\Services\SettingsService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetSessionLifetime
{
    public function handle(Request $request, Closure $next): Response
    {
        config(['session.lifetime' => app(SettingsService::class)->get('authentication.session_idle_timeout_minutes')]);

        return $next($request);
    }
}
