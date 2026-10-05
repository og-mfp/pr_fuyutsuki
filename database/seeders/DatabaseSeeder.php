<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $viewDashboard = Permission::findOrCreate('view dashboard');
        $manageAccess = Permission::findOrCreate('manage access');

        Role::findOrCreate('member')->syncPermissions([$viewDashboard]);
        Role::findOrCreate('admin')->syncPermissions([$viewDashboard, $manageAccess]);

    }
}
