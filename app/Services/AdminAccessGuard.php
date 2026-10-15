<?php

namespace App\Services;

use App\Models\Group;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class AdminAccessGuard
{
    public function isSuperAdministrator(User $user): bool
    {
        return $user->groups()->where('slug', 'super-admin')->exists();
    }

    public function ensureCanManageGroup(User $actor, Group $group): void
    {
        abort_if(in_array($group->slug, ['super-admin', 'admin'], true) && ! $this->isSuperAdministrator($actor), 403);
    }

    /** @param iterable<string> $slugs */
    public function ensureCanAssign(User $actor, iterable $slugs): void
    {
        $changed = collect($slugs);
        abort_if($changed->diff($actor->permissionSlugs())->isNotEmpty(), 403);
    }

    public function lockAssignments(): void
    {
        // ponytail: serialize RBAC writes; use a dedicated lock if contention matters.
        User::query()->orderBy('id')->lockForUpdate()->get(['id']);
        Group::query()->orderBy('id')->lockForUpdate()->get(['id']);
    }

    public function ensureAnotherSuperAdministrator(User $excludedUser): void
    {
        if (! User::whereNull('frozen_at')->whereKeyNot($excludedUser->id)
            ->whereHas('groups', fn ($query) => $query->where('slug', 'super-admin'))->exists()) {
            throw ValidationException::withMessages(['groups' => 'At least one Super Administrator must remain active.']);
        }
    }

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
