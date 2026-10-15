<?php

namespace Database\Seeders;

use App\Models\Group;
use App\Models\Permission;
use Illuminate\Database\Seeder;

class RbacSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(PermissionSeeder::class);
        Group::firstOrCreate(['slug' => 'std-user'], ['name' => 'Std User']);
        $administrator = Group::firstOrCreate(['slug' => 'admin'], ['name' => 'Administrator']);
        $administrator->permissions()->sync(Permission::whereIn('slug', [
            'admin.access', 'users.view', 'users.create', 'users.update', 'users.delete',
            'groups.view', 'groups.create', 'groups.update', 'groups.delete',
            'permissions.view', 'permissions.assign', 'audit.view', 'audit.export',
        ])->pluck('id'));
        $admin = Group::firstOrCreate(['slug' => 'super-admin'], ['name' => 'Super Administrator']);
        $admin->permissions()->sync(Permission::whereIn('slug', Permission::catalogSlugs())->pluck('id'));
    }
}
