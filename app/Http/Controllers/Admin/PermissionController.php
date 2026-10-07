<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PermissionController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Permission::class);
        $catalog = Config::array('permissions');
        $permissions = Permission::with('groups:id,name')->orderBy('slug')->get();

        return Inertia::render('admin/Permissions', [
            'catalog' => $catalog,
            'permissions' => $permissions,
            'stale' => $permissions->pluck('slug')->diff(Permission::catalogSlugs())->values(),
        ]);
    }
}
