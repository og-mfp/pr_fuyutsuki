<?php

namespace App\Http\Controllers\Admin;

use App\Concerns\ProfileValidationRules;
use App\Http\Controllers\Controller;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use App\Services\AdminAccessGuard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Password as PasswordBroker;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    use ProfileValidationRules;

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);
        $search = trim((string) ($request->validate(['search' => ['nullable', 'string', 'max:255']])['search'] ?? ''));

        return Inertia::render('admin/Users', [
            'users' => User::with('groups:id,name')
                ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                    ->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($search).'%'])
                    ->orWhereRaw('LOWER(email) LIKE ?', ['%'.mb_strtolower($search).'%'])))
                ->orderBy('name')->paginate(20, ['id', 'name', 'email', 'email_verified_at', 'frozen_at', 'created_at'])
                ->withQueryString(),
            'groups' => Group::orderBy('name')->get(['id', 'name']),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
            'search' => $search,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', User::class);
        $data = $request->validate([
            ...$this->profileRules(),
            'password' => ['required', 'string', Password::default(), 'confirmed'],
            'groups' => ['array'],
            'groups.*' => ['integer', Rule::exists('groups', 'id')],
        ]);
        $this->authorizeGroups($request, array_map('intval', $data['groups'] ?? []));
        DB::transaction(function () use ($data) {
            $user = User::create(['name' => $data['name'], 'email' => $data['email'], 'password' => $data['password']]);
            $user->groups()->sync($data['groups'] ?? []);
        });

        return back();
    }

    public function update(Request $request, User $user, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('update', $user);
        $data = $request->validate([
            ...$this->profileRules($user->id),
            'groups' => ['array'],
            'groups.*' => ['integer', Rule::exists('groups', 'id')],
            'groups_present' => ['sometimes', 'boolean'],
        ]);
        $ids = array_map('intval', array_key_exists('groups', $data) || isset($data['groups_present'])
            ? ($data['groups'] ?? []) : $user->groups()->pluck('groups.id')->all());
        $currentIds = $user->groups()->pluck('groups.id')->all();
        sort($ids);
        sort($currentIds);
        if ($ids !== $currentIds) {
            Gate::authorize('assign', Permission::class);
            $this->authorizeGroups($request, $ids);
        }
        DB::transaction(function () use ($request, $user, $data, $ids, $guard) {
            User::query()->lockForUpdate()->get(['id']);
            if ($user->hasPermission('admin.access') && ! Group::whereIn('id', $ids)->whereHas('permissions', fn ($q) => $q->where('slug', 'admin.access'))->exists()) {
                if ($request->user()->is($user)) {
                    throw ValidationException::withMessages(['groups' => 'You cannot remove your own administrator access.']);
                }
                $guard->ensureAnotherAdministrator($user);
            }
            $user->fill(['name' => $data['name'], 'email' => $data['email']]);
            if ($user->isDirty('email')) {
                $user->email_verified_at = null;
            }
            $user->save();
            $user->groups()->sync($ids);
        });

        return back();
    }

    public function destroy(User $user, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('delete', $user);
        DB::transaction(function () use ($user, $guard) {
            User::query()->lockForUpdate()->get(['id']);
            if ($user->hasPermission('admin.access')) {
                $guard->ensureAnotherAdministrator($user);
            }
            $user->delete();
        });

        return back();
    }

    public function sendPasswordReset(User $user): RedirectResponse
    {
        Gate::authorize('resetPassword', $user);
        $status = PasswordBroker::broker(config('fortify.passwords'))->sendResetLink(['email' => $user->email]);

        if ($status !== PasswordBroker::RESET_LINK_SENT) {
            throw ValidationException::withMessages(['password_reset' => __($status)]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Password reset link sent.']);

        return back();
    }

    public function freeze(User $user, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('freeze', $user);
        DB::transaction(function () use ($user, $guard) {
            User::query()->lockForUpdate()->get(['id']);
            $user->refresh();
            if ($user->frozen_at) {
                return;
            }
            if ($user->hasPermission('admin.access')) {
                $guard->ensureAnotherAdministrator($user);
            }
            $user->frozen_at = now();
            $user->setRememberToken(Str::random(60));
            $user->save();
            if (config('session.driver') === 'database') {
                DB::connection(config('session.connection'))->table(config('session.table', 'sessions'))
                    ->where('user_id', $user->id)->delete();
            }
        });

        return back();
    }

    public function unfreeze(User $user): RedirectResponse
    {
        Gate::authorize('unfreeze', $user);
        $user->forceFill(['frozen_at' => null])->save();

        return back();
    }

    /** @param array<int> $ids */
    private function authorizeGroups(Request $request, array $ids): void
    {
        if ($ids === []) {
            return;
        }
        Gate::authorize('assign', Permission::class);
        $actorPermissions = $request->user()->permissionSlugs();
        foreach (Group::whereIn('id', $ids)->with('permissions:id,slug')->get() as $group) {
            if ($group->permissions->pluck('slug')->diff($actorPermissions)->isNotEmpty()) {
                abort(403);
            }
        }
    }
}
