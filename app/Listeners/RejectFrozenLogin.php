<?php

namespace App\Listeners;

use App\Models\User;
use Illuminate\Auth\Events\Login;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class RejectFrozenLogin
{
    public function handle(Login $event): void
    {
        if (! $event->user instanceof User || ! $event->user->frozen_at) {
            return;
        }

        Auth::guard($event->guard)->logout();
        request()->session()->invalidate();
        request()->session()->regenerateToken();

        throw ValidationException::withMessages(['email' => 'This account is frozen. Contact an administrator.']);
    }
}
