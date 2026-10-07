<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use App\Services\AdminAccessGuard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class GroupController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Group::class);

        return Inertia::render('admin/Groups', [
            'groups' => Group::with(['permissions:id,name,slug', 'users:id,name,email'])->orderBy('name')->get(),
            'permissions' => Permission::whereIn('slug', Permission::catalogSlugs())->orderBy('slug')->get(['id', 'name', 'slug']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Group::class);
        $data = $request->validate($this->rules());
        Group::create($data);

        return back();
    }

    public function update(Request $request, Group $group): RedirectResponse
    {
        Gate::authorize('update', $group);
        $data = $request->validate($this->rules($group));
        if ($group->slug === 'admin' && $data['slug'] !== 'admin') {
            throw ValidationException::withMessages(['slug' => 'The administrator group slug is reserved.']);
        }
        $group->update($data);

        return back();
    }

    public function destroy(Group $group, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('delete', $group);
        DB::transaction(function () use ($group, $guard) {
            User::query()->lockForUpdate()->get(['id']);
            Group::query()->lockForUpdate()->get(['id']);
            if ($group->permissions()->where('slug', 'admin.access')->exists() && $group->users()->exists()) {
                $guard->ensureAnotherAdministrator(excludedGroup: $group);
            }
            $group->delete();
        });

        return back();
    }

    public function syncPermissions(Request $request, Group $group, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('assign', Permission::class);
        $data = $request->validate([
            'permissions' => ['array'],
            'permissions.*' => ['integer', Rule::exists('permissions', 'id')],
        ]);
        $ids = $data['permissions'] ?? [];
        $catalog = Permission::catalogSlugs();
        $selected = Permission::whereIn('id', $ids)->get(['id', 'slug']);
        if ($selected->count() !== count(array_unique($ids)) || $selected->pluck('slug')->diff($catalog)->isNotEmpty()
            || $selected->pluck('slug')->diff($request->user()->permissionSlugs())->isNotEmpty()) {
            abort(403);
        }
        DB::transaction(function () use ($group, $guard, $selected) {
            User::query()->lockForUpdate()->get(['id']);
            Group::query()->lockForUpdate()->get(['id']);
            $removesAdmin = $group->permissions()->where('slug', 'admin.access')->exists()
                && ! $selected->contains('slug', 'admin.access');
            if ($group->slug === 'admin' && $removesAdmin) {
                throw ValidationException::withMessages(['permissions' => 'The administrator group must retain admin.access.']);
            }
            if ($removesAdmin && $group->users()->exists()) {
                $guard->ensureAnotherAdministrator(excludedGroup: $group);
            }
            $group->permissions()->sync($selected->pluck('id'));
        });

        return back();
    }

    /** @return array<string, array<int, mixed>> */
    private function rules(?Group $group = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('groups', 'slug')->ignore($group)],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
