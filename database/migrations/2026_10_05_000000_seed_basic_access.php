<?php

use App\Models\Group;
use App\Models\Permission;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        foreach (Permission::catalogSlugs() as $slug) {
            Permission::firstOrCreate(['slug' => $slug], ['name' => str($slug)->replace('.', ' ')->title()]);
        }
        Group::firstOrCreate(['slug' => 'member'], ['name' => 'Member']);
        $admin = Group::firstOrCreate(['slug' => 'admin'], ['name' => 'Administrator']);
        $admin->permissions()->sync(Permission::pluck('id'));
    }

    public function down(): void {}
};
