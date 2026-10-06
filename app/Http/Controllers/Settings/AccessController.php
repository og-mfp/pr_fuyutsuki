<?php

namespace App\Http\Controllers\Settings;

use App\Concerns\ProfileValidationRules;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AccessController extends Controller
{
    use ProfileValidationRules;

    public function show(): Response
    {
        return Inertia::render('settings/Access', [
            'users' => User::query()->with('roles:id,name')->orderBy('name')->get(['id', 'name', 'email']),
            'groups' => Role::query()->with('permissions:id,name')->orderBy('name')->get(['id', 'name']),
            'permissions' => Permission::query()->orderBy('name')->get(['id', 'name']),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    public function users(): Response
    {
        return Inertia::render('super/rbac/users', [
            'users' => User::query()->with('roles:id,name')->orderBy('name')->get(['id', 'name', 'email']),
            'groups' => Role::query()->orderBy('name')->get(['id', 'name']),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    public function storeUser(Request $request): RedirectResponse
    {
        $data = $request->validate([
            ...$this->profileRules(),
            'password' => ['required', 'string', Password::default(), 'confirmed'],
            'groups' => ['array'],
            'groups.*' => ['string', Rule::exists(Role::class, 'name')],
        ]);

        $user = User::create($data);
        $user->syncRoles($data['groups'] ?? []);

        return $this->success('User created.');
    }

    public function updateUser(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            ...$this->profileRules($user->id),
            'password' => ['nullable', 'string', Password::default(), 'confirmed'],
            'groups' => ['array'],
            'groups.*' => ['string', Rule::exists(Role::class, 'name')],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->fill($data);

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();
        $user->syncRoles($data['groups'] ?? []);

        return $this->success('User updated.');
    }

    public function destroyUser(Request $request, User $user): RedirectResponse
    {
        if ($request->user()->is($user)) {
            throw ValidationException::withMessages(['user' => 'You cannot delete your own account here.']);
        }

        $user->delete();

        return $this->success('User deleted.');
    }

    public function storeGroup(Request $request): RedirectResponse
    {
        $data = $request->validate($this->groupRules());
        $group = Role::create(['name' => $data['name']]);
        $group->syncPermissions($data['permissions'] ?? []);

        return $this->success('Group created.');
    }

    public function updateGroup(Request $request, Role $group): RedirectResponse
    {
        $data = $request->validate($this->groupRules($group));
        $group->update(['name' => $data['name']]);
        $group->syncPermissions($data['permissions'] ?? []);

        return $this->success('Group updated.');
    }

    public function destroyGroup(Role $group): RedirectResponse
    {
        $group->delete();

        return $this->success('Group deleted.');
    }

    public function storePermission(Request $request): RedirectResponse
    {
        Permission::create($request->validate($this->permissionRules()));

        return $this->success('Permission created.');
    }

    public function updatePermission(Request $request, Permission $permission): RedirectResponse
    {
        $this->ensurePermissionIsEditable($permission);
        $permission->update($request->validate($this->permissionRules($permission)));

        return $this->success('Permission updated.');
    }

    public function destroyPermission(Permission $permission): RedirectResponse
    {
        $this->ensurePermissionIsEditable($permission);
        $permission->delete();

        return $this->success('Permission deleted.');
    }

    private function groupRules(?Role $group = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique(Role::class)->ignore($group)],
            'permissions' => ['array'],
            'permissions.*' => ['string', Rule::exists(Permission::class, 'name')],
        ];
    }

    private function permissionRules(?Permission $permission = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique(Permission::class)->ignore($permission)],
        ];
    }

    private function ensurePermissionIsEditable(Permission $permission): void
    {
        if ($permission->name === 'manage access') {
            throw ValidationException::withMessages(['permission' => 'The access-management permission is required by RBAC.']);
        }
    }

    private function success(string $message): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => __($message)]);

        return back();
    }
}
