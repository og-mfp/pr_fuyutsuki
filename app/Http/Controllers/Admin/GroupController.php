<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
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
            'groups' => Group::with(Gate::allows('viewAny', User::class)
                ? ['permissions:id,name,slug', 'users:id,name']
                : ['permissions:id,name,slug'])->orderBy('name')->get(),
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
        $guard->ensureCanManageGroup($group);
        $data = $request->validate($this->rules($group));
        if (in_array($group->slug, ['owner', 'std-usr'], true) && $data['slug'] !== $group->slug) {
            throw ValidationException::withMessages(['slug' => 'Default group slugs are reserved.']);
        }
        $group->update($data);

        return back();
    }

    public function destroy(Request $request, Group $group, AdminAccessGuard $guard): RedirectResponse
    {
        Gate::authorize('delete', $group);
        $guard->ensureCanManageGroup($group);
        DB::transaction(function () use ($request, $group, $guard) {
            $guard->lockAssignments();
            $request->user()->refresh();
            $group->refresh();
            Gate::authorize('access-admin');
            Gate::authorize('delete', $group);
            $guard->ensureCanManageGroup($group);
            $guard->ensureCanAssign($request->user(), $group->permissions()->pluck('slug'));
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
        $guard->ensureCanManageGroup($group);
        $data = $request->validate([
            'permissions' => ['array'],
            'permissions.*' => ['integer', 'distinct', Rule::exists('permissions', 'id')],
        ]);
        DB::transaction(function () use ($request, $data, $group, $guard) {
            $guard->lockAssignments();
            $request->user()->refresh();
            $group->refresh();
            Gate::authorize('access-admin');
            Gate::authorize('assign', Permission::class);
            $guard->ensureCanManageGroup($group);
            $selected = Permission::whereIn('id', $data['permissions'] ?? [])->get(['id', 'slug']);
            $previousIds = $group->permissions()->pluck('permissions.id')->map(fn ($id) => (int) $id)->all();
            $current = $group->permissions()->pluck('slug');
            $desired = $selected->pluck('slug');
            $changed = $current->diff($desired)->merge($desired->diff($current));
            $guard->ensureCanAssign($request->user(), $changed);
            abort_if(! $guard->isOwner($request->user())
                && $changed->intersect(['admin.access', 'permissions.assign'])->isNotEmpty(), 403);
            $removesAdmin = $group->permissions()->where('slug', 'admin.access')->exists()
                && ! $selected->contains('slug', 'admin.access');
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
