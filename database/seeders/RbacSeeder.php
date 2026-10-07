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
        Group::firstOrCreate(['slug' => 'member'], ['name' => 'Member']);
        $admin = Group::firstOrCreate(['slug' => 'admin'], ['name' => 'Administrator']);
        $admin->permissions()->sync(Permission::whereIn('slug', Permission::catalogSlugs())->pluck('id'));
    }
}
