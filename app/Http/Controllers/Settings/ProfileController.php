<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PersonalInformationUpdateRequest;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Services\AdminAccessGuard;
use App\Services\SettingsService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('settings/Profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail
                && app(SettingsService::class)->get('users.email_confirmation_required'),
            'status' => $request->session()->get('status'),
            'personalInformation' => [
                'full_name' => $user->full_name ?? '',
                'date_of_birth' => $user->date_of_birth?->toDateString() ?? '',
                'address' => $user->address ?? '',
                'primary_phone' => $user->primary_phone ?? '',
                'secondary_phone' => $user->secondary_phone ?? '',
            ],
        ]);
    }

    public function editLocalization(Request $request): Response
    {
        return Inertia::render('settings/Localization', [
            'localization' => $request->user()->only(['language', 'timezone', 'date_format', 'time_format', 'number_format', 'currency', 'currency_display']),
            'timezones' => \DateTimeZone::listIdentifiers(),
        ]);
    }

    public function updateLocalization(Request $request): RedirectResponse
    {
        $request->user()->update($request->validate([
            'language' => ['required', 'in:en,id'],
            'timezone' => ['required', 'timezone'],
            'date_format' => ['required', 'in:Y-m-d,d/m/Y,m/d/Y'],
            'time_format' => ['required', 'in:H:i,h:i A'],
            'number_format' => ['required', Rule::in(['1,234.56', '1.234,56', '1 234,56'])],
            'currency' => ['required', 'string', 'size:3', 'alpha', 'uppercase'],
            'currency_display' => ['required', 'in:symbol,code'],
        ]));

        return to_route('localization.edit');
    }

    public function updatePersonalInformation(PersonalInformationUpdateRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        activity('users')->event('profile.personal-information-updated')
            ->causedBy($request->user())->performedOn($request->user())
            ->log('profile.personal-information-updated');

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Personal information updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $data = $request->validated();
        if ($data['email'] !== $request->user()->email) {
            $request->validate(['current_password' => ['required', 'current_password']]);
        }
        $request->user()->fill($data);

        $emailChanged = $request->user()->isDirty('email');
        if ($emailChanged) {
            $request->user()->email_verified_at = null;
            $request->user()->setRememberToken(Str::random(60));
        }

        $request->user()->save();
        if ($emailChanged && config('session.driver') === 'database') {
            DB::connection(config('session.connection'))->table(config('session.table', 'sessions'))
                ->where('user_id', $request->user()->id)->where('id', '!=', $request->session()->getId())->delete();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request, AdminAccessGuard $guard): RedirectResponse
    {
        $user = $request->user();

        DB::transaction(function () use ($user, $guard) {
            $guard->lockAssignments();
            if ($guard->isSuperAdministrator($user)) {
                $guard->ensureAnotherSuperAdministrator($user);
            }
            if ($user->hasPermission('admin.access')) {
                $guard->ensureAnotherAdministrator($user);
            }
            Auth::logout();
            $user->delete();
        });

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
