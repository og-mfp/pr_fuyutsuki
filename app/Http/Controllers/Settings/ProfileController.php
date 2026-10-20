<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PersonalInformationUpdateRequest;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Services\SettingsService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $profile = $request->user()->profile;

        return Inertia::render('settings/Profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail
                && app(SettingsService::class)->get('users.email_confirmation_required'),
            'status' => $request->session()->get('status'),
            'personalInformation' => [
                'full_name' => $profile?->full_name ?? '',
                'date_of_birth' => $profile?->date_of_birth?->toDateString() ?? '',
                'address' => $profile?->address ?? '',
                'primary_phone' => $profile?->primary_phone ?? '',
                'secondary_phone' => $profile?->secondary_phone ?? '',
            ],
        ]);
    }

    public function updatePersonalInformation(PersonalInformationUpdateRequest $request): RedirectResponse
    {
        $request->user()->profile()->updateOrCreate([], $request->validated());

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
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
