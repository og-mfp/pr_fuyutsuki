<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

return new class extends Migration
{
    public function up(): void
    {
        $viewDashboard = Permission::findOrCreate('view dashboard');
        $manageAccess = Permission::findOrCreate('manage access');

        Role::findOrCreate('member')->syncPermissions([$viewDashboard]);
        Role::findOrCreate('admin')->syncPermissions([$viewDashboard, $manageAccess]);
    }

    public function down(): void
    {
        // Roles may be assigned after deployment; the table migration owns cleanup.
    }
};
