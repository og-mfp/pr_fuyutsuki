<?php

namespace App\Http\Middleware;

use App\Models\MaintenanceWindow;
use App\Services\ApplicationHealthService;
use App\Services\SettingsService;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Throwable;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        try {
            $lead = (int) app(SettingsService::class)->get('health_maintenance.announcement_lead_hours');
            $announcements = MaintenanceWindow::where('status', 'scheduled')->where('published', true)
                ->whereBetween('scheduled_start_at', [now(), now()->addHours($lead)])
                ->orderBy('scheduled_start_at')->get(['id', 'title', 'public_message', 'scheduled_start_at', 'scheduled_end_at']);
        } catch (Throwable) {
            $announcements = collect();
        }

        return [
            ...parent::share($request),
            'name' => app(SettingsService::class)->get('general.display_name'),
            'appVersion' => config('app.version'),
            'maintenanceActive' => app(ApplicationHealthService::class)->maintenanceStatus()['active'],
            'maintenanceAnnouncements' => $announcements,
            'branding' => app(SettingsService::class)->category('general'),
            'canRegister' => app(SettingsService::class)->get('users.registration_mode') === 'public'
                && ! app(SettingsService::class)->get('authentication.authentication_lockdown'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'localization' => $user->only(['language', 'timezone', 'date_format', 'time_format', 'number_format', 'currency', 'currency_display']),
                    'email_verified_at' => $user->email_verified_at,
                    'two_factor_enabled' => (bool) $user->two_factor_confirmed_at,
                    'groups' => $user->groups()->pluck('slug'),
                    'permissions' => $user->permissionSlugs(),
                ] : null,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
