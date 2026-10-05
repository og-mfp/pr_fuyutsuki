<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RoleBasedAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_group_permissions_are_enforced(): void
    {
        $permission = Permission::findByName('view dashboard');
        $group = Role::findByName('member');
        $group->givePermissionTo($permission);

        $user = User::factory()->create();
        $user->assignRole($group);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk();

        $this->get(route('access.show'))->assertForbidden();
    }

    public function test_admin_can_view_access_management(): void
    {
        $user = User::factory()->create();
        $user->assignRole('admin');

        $this->actingAs($user)
            ->get(route('access.show'))
            ->assertInertia(fn ($page) => $page
                ->component('settings/Access')
                ->has('users', 1)
                ->has('groups', 2)
                ->has('permissions', 2));
    }

    public function test_admin_can_manage_users(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)->post(route('access.users.store'), [
            'name' => 'Managed User',
            'email' => 'managed@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'groups' => ['member'],
        ])->assertSessionHasNoErrors();

        $user = User::whereEmail('managed@example.com')->firstOrFail();
        $this->assertTrue($user->hasRole('member'));

        $this->put(route('access.users.update', $user), [
            'name' => 'Updated User',
            'email' => 'updated@example.com',
            'groups' => ['admin'],
        ])->assertSessionHasNoErrors();

        $this->assertTrue($user->refresh()->hasRole('admin'));

        $this->delete(route('access.users.destroy', $user))->assertSessionHasNoErrors();
        $this->assertModelMissing($user);

        $this->delete(route('access.users.destroy', $admin))
            ->assertSessionHasErrors('user');
        $this->assertModelExists($admin);
    }

    public function test_admin_can_manage_groups_and_permissions(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $this->actingAs($admin);

        $this->post(route('access.permissions.store'), ['name' => 'publish articles'])
            ->assertSessionHasNoErrors();
        $permission = Permission::findByName('publish articles');

        $this->post(route('access.groups.store'), [
            'name' => 'editor',
            'permissions' => [$permission->name],
        ])->assertSessionHasNoErrors();
        $group = Role::findByName('editor');
        $this->assertTrue($group->hasPermissionTo($permission));

        $this->put(route('access.groups.update', $group), [
            'name' => 'publisher',
            'permissions' => [],
        ])->assertSessionHasNoErrors();
        $this->assertSame('publisher', $group->refresh()->name);

        $this->put(route('access.permissions.update', $permission), ['name' => 'publish news'])
            ->assertSessionHasNoErrors();

        $this->delete(route('access.groups.destroy', $group))->assertSessionHasNoErrors();
        $this->delete(route('access.permissions.destroy', $permission))->assertSessionHasNoErrors();

        $this->assertModelMissing($group);
        $this->assertModelMissing($permission);
    }
}
