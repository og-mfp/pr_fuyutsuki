<?php

use App\Http\Middleware\ExpireRiskChallenge;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RejectFrozenSession;
use App\Http\Middleware\RejectRevokedMaintenanceSession;
use App\Http\Middleware\RequireConfiguredEmailVerification;
use App\Http\Middleware\RequirePasswordUnlessSecurityChallenge;
use App\Http\Middleware\RequireSecurityChallenge;
use App\Http\Middleware\RestrictConcurrentSessions;
use App\Http\Middleware\SetSessionLifetime;
use App\Http\Middleware\SetUserLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);
        $middleware->alias(['verified' => RequireConfiguredEmailVerification::class, 'password.confirm' => RequirePasswordUnlessSecurityChallenge::class]);

        $middleware->web(prepend: [SetSessionLifetime::class], append: [
            AuthenticateSession::class,
            RejectRevokedMaintenanceSession::class,
            ExpireRiskChallenge::class,
            RejectFrozenSession::class,
            RequireSecurityChallenge::class,
            RestrictConcurrentSessions::class,
            SetUserLocale::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
        $exceptions->respond(function ($response, Throwable $exception, Request $request) {
            if ($response->getStatusCode() === 403 && $request->is('admin/*')) {
                Log::warning('Admin RBAC denial.', [
                    'user_id' => $request->user()?->id,
                    'route' => $request->route()?->getName(),
                ]);
            }

            if (config('app.debug')) {
                return $response;
            }

            $status = $response->getStatusCode();
            if (! $request->is('api/*') && ! $request->expectsJson() && $status >= 400) {
                return Inertia::render('errors/Index', ['status' => $status])->toResponse($request)->setStatusCode($status);
            }

            return $response;
        });
    })->create();
