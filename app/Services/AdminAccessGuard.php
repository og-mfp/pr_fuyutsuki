<?php

namespace App\Services;

use App\Models\Group;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class AdminAccessGuard
{
    public function ensureAnotherAdministrator(?User $excludedUser = null, ?Group $excludedGroup = null): void
    {
        $remaining = User::query()->whereNull('frozen_at')->whereHas('groups', function ($query) use ($excludedGroup) {
            if ($excludedGroup) {
                $query->whereKeyNot($excludedGroup->id);
            }
            $query->whereHas('permissions', fn ($permissions) => $permissions->where('slug', 'admin.access'));
        });
        if ($excludedUser) {
            $remaining->whereKeyNot($excludedUser->id);
        }
        if (! $remaining->exists()) {
            throw ValidationException::withMessages(['groups' => 'At least one administrator must retain access.']);
        }
    }
}
