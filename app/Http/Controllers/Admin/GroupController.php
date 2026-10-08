<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Group;
use App\Models\Permission;
use App\Services\AdminAccessGuard;
use App\Services\AuditRelationships;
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
            'permissions' => Permission::orderBy('slug')->get(['id', 'name', 'slug']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Group::class);
        $data = $request->validate($this->rules());
        Group::create($data);

        return back();
    }

    public function update(Request $request, Group $group, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('update', $group);
        $guard->ensureCanManageGroup($request->user(), $group);
        $data = $request->validate($this->rules($group));
        if (in_array($group->slug, ['super-admin', 'admin', 'std-user'], true) && $data['slug'] !== $group->slug) {
            throw ValidationException::withMessages(['slug' => 'Default group slugs are reserved.']);
        }
        $group->update($data);

        return back();
    }

    public function destroy(Request $request, Group $group, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('delete', $group);
        $guard->ensureCanManageGroup($request->user(), $group);
        DB::transaction(function () use ($group, $guard) {
            $guard->lockAssignments();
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
        $guard->ensureCanManageGroup($request->user(), $group);
        $data = $request->validate([
            'permissions' => ['array'],
            'permissions.*' => ['integer', 'distinct', Rule::exists('permissions', 'id')],
        ]);
        DB::transaction(function () use ($request, $data, $group, $guard) {
            $guard->lockAssignments();
            $selected = Permission::whereIn('id', $data['permissions'] ?? [])->get(['id', 'slug']);
            $previousIds = $group->permissions()->pluck('permissions.id')->map(fn ($id) => (int) $id)->all();
            $current = $group->permissions()->pluck('slug');
            $desired = $selected->pluck('slug');
            $changed = $current->diff($desired)->merge($desired->diff($current));
            $guard->ensureCanAssign($request->user(), $changed);
            abort_if(! $guard->isSuperAdministrator($request->user())
                && $changed->intersect(['admin.access', 'permissions.assign'])->isNotEmpty(), 403);
            $removesAdmin = $group->permissions()->where('slug', 'admin.access')->exists()
                && ! $selected->contains('slug', 'admin.access');
            if ($group->slug === 'super-admin' && $desired->intersect(Permission::catalogSlugs())->count() !== count(Permission::catalogSlugs())) {
                throw ValidationException::withMessages(['permissions' => 'Super Administrator must retain every active permission.']);
            }
            if ($group->slug === 'super-admin' && $removesAdmin) {
                throw ValidationException::withMessages(['permissions' => 'The Super Administrator group must retain admin.access.']);
            }
            if ($removesAdmin && $group->users()->exists()) {
                $guard->ensureAnotherAdministrator(excludedGroup: $group);
            }
            $group->permissions()->sync($selected->pluck('id'));
            if (! $request->user()->hasPermission('admin.access')) {
                throw ValidationException::withMessages(['permissions' => 'You cannot remove your own administrator access.']);
            }
            AuditRelationships::record($group, 'permissions', $previousIds, $selected->pluck('id')->map(fn ($id) => (int) $id)->all());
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
