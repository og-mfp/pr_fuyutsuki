<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class LegacyAccessMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_existing_manage_access_grants_are_preserved(): void
    {
        $roleUser = User::factory()->create();
        $directUser = User::factory()->create();

        Schema::disableForeignKeyConstraints();
        Schema::drop('group_permission');
        Schema::drop('group_user');
        Schema::drop('groups');
        Schema::drop('permissions');
        Schema::enableForeignKeyConstraints();

        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('guard_name');
            $table->timestamps();
        });
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('guard_name');
            $table->timestamps();
        });
        Schema::create('role_has_permissions', function (Blueprint $table) {
            $table->unsignedBigInteger('role_id');
            $table->unsignedBigInteger('permission_id');
        });
        Schema::create('model_has_roles', function (Blueprint $table) {
            $table->unsignedBigInteger('role_id');
            $table->unsignedBigInteger('model_id');
            $table->string('model_type');
        });
        Schema::create('model_has_permissions', function (Blueprint $table) {
            $table->unsignedBigInteger('permission_id');
            $table->unsignedBigInteger('model_id');
            $table->string('model_type');
        });

        DB::table('permissions')->insert(['id' => 1, 'name' => 'manage access', 'guard_name' => 'web']);
        DB::table('roles')->insert(['id' => 1, 'name' => 'admin', 'guard_name' => 'web']);
        DB::table('role_has_permissions')->insert(['role_id' => 1, 'permission_id' => 1]);
        DB::table('model_has_roles')->insert(['role_id' => 1, 'model_id' => $roleUser->id, 'model_type' => User::class]);
        DB::table('model_has_permissions')->insert(['permission_id' => 1, 'model_id' => $directUser->id, 'model_type' => User::class]);

        $migration = require database_path('migrations/2026_10_07_000000_migrate_spatie_access.php');
        $migration->up();

        $this->assertTrue($roleUser->hasPermission('admin.access'));
        $this->assertTrue($directUser->hasPermission('admin.access'));
        $this->assertTrue(Schema::hasTable('legacy_spatie_permissions'));
    }
}
