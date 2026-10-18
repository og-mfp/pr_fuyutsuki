<?php

namespace App\Providers;

use App\Listeners\AuditAuthentication;
use App\Listeners\RejectFrozenLogin;
use App\Models\User;
use App\Services\SettingsService;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Events\TwoFactorAuthenticationConfirmed;
use Laravel\Fortify\Events\TwoFactorAuthenticationDisabled;
use Laravel\Fortify\Events\TwoFactorAuthenticationEnabled;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        Gate::define('manage-system-settings', fn (User $user) => ! $user->frozen_at && $user->groups()->where('slug', 'super-admin')->exists());
        Gate::define('access-admin', fn (User $user) => $user->hasPermission('admin.access'));
        Gate::define('audit.view', fn (User $user) => $user->hasPermission('audit.view'));
        Gate::define('audit.export', fn (User $user) => $user->hasPermission('audit.export'));
        Gate::define('audit.manage-retention', fn (User $user) => $user->hasPermission('audit.manage-retention'));
        Event::listen(Login::class, RejectFrozenLogin::class);
        foreach ([Login::class, Logout::class, Failed::class, Lockout::class, PasswordReset::class,
            TwoFactorAuthenticationEnabled::class, TwoFactorAuthenticationConfirmed::class,
            TwoFactorAuthenticationDisabled::class] as $event) {
            Event::listen($event, AuditAuthentication::class);
        }
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(function (): Password {
            $settings = app(SettingsService::class);
            $rule = Password::min((int) $settings->get('authentication.password_min_length'));

            return $settings->get('authentication.password_policy') === 'strong'
                ? $rule->mixedCase()->letters()->numbers()->symbols()->uncompromised()
                : $rule;
        });
    }
}
