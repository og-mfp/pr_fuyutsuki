<?php

namespace Tests\Feature;

use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleBasedAccessTest extends TestCase
{
    use RefreshDatabase;

    private function admin(array $slugs = []): User
    {
        $user = User::factory()->create();
        $group = Group::create(['name' => 'Test admin', 'slug' => 'test-admin-'.$user->id]);
        $group->permissions()->sync(Permission::whereIn('slug', ['admin.access', ...$slugs])->pluck('id'));
        $user->groups()->attach($group);

        return $user;
    }

    public function test_admin_entry_requires_authentication_and_admin_access(): void
    {
        $this->get(route('admin.users.index'))->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->get(route('admin.users.index'))->assertForbidden();
    }

    public function test_user_actions_follow_policy_permissions(): void
    {
        $viewer = $this->admin(['users.view']);
        $this->actingAs($viewer)->get(route('admin.users.index'))->assertOk();
        $this->post(route('admin.users.store'), ['name' => 'Denied'])->assertForbidden();

        $creator = $this->admin(['users.create']);
        $this->actingAs($creator)->post(route('admin.users.store'), [
            'name' => 'New user', 'email' => 'new@example.com',
            'password' => 'password', 'password_confirmation' => 'password',
        ])->assertRedirect();
        $user = User::where('email', 'new@example.com')->firstOrFail();
        $this->put(route('admin.users.update', $user), ['name' => 'Changed', 'email' => $user->email])->assertForbidden();
        $this->delete(route('admin.users.destroy', $user))->assertForbidden();
    }

    public function test_user_table_search_filters_results(): void
    {
        $viewer = $this->admin(['users.view']);
        User::factory()->create(['name' => 'Needle User', 'email' => 'needle@example.com']);
        User::factory()->create(['name' => 'Other User', 'email' => 'other@example.com']);

        $this->actingAs($viewer)->get(route('admin.users.index', ['search' => 'NEEDLE']))
            ->assertInertia(fn ($page) => $page
                ->component('admin/Users')
                ->where('search', 'NEEDLE')
                ->has('users.data', 1)
                ->where('users.data.0.email', 'needle@example.com'));
    }

    public function test_admin_cannot_delete_self_or_final_administrator(): void
    {
        $admin = $this->admin(['users.delete']);
        $this->actingAs($admin)->delete(route('admin.users.destroy', $admin))->assertForbidden();
        $other = $this->admin(['users.delete']);
        $this->delete(route('admin.users.destroy', $other))->assertRedirect();
        $this->assertModelMissing($other);
    }

    public function test_only_permission_assigners_can_change_group_permissions(): void
    {
        $admin = $this->admin(['groups.view', 'groups.update']);
        $group = Group::create(['name' => 'Editors', 'slug' => 'editors']);
        $this->actingAs($admin)->put(route('admin.groups.permissions', $group), ['permissions' => []])->assertForbidden();
        $admin->groups()->firstOrFail()->permissions()->attach(Permission::where('slug', 'permissions.assign')->firstOrFail());
        $this->put(route('admin.groups.permissions', $group), ['permissions' => []])->assertRedirect();
    }

    public function test_group_deletion_respects_policy_and_protects_administrator_group(): void
    {
        $group = Group::create(['name' => 'Editors', 'slug' => 'editors']);
        $viewer = $this->admin(['groups.view']);
        $this->actingAs($viewer)->delete(route('admin.groups.destroy', $group))->assertForbidden();

        $manager = $this->admin(['groups.delete']);
        $this->actingAs($manager)->delete(route('admin.groups.destroy', Group::where('slug', 'admin')->firstOrFail()))->assertForbidden();
        $this->delete(route('admin.groups.destroy', $group))->assertRedirect();
        $this->assertModelMissing($group);
    }

    public function test_administrator_cannot_remove_their_own_access_or_grant_unheld_permissions(): void
    {
        $admin = $this->admin(['users.update', 'groups.view', 'permissions.assign']);
        $this->actingAs($admin)->put(route('admin.users.update', $admin), [
            'name' => $admin->name, 'email' => $admin->email, 'groups' => [],
        ])->assertSessionHasErrors('groups');
        $this->assertTrue($admin->fresh()->hasPermission('admin.access'));

        $group = Group::create(['name' => 'Editors', 'slug' => 'editors']);
        $permission = Permission::where('slug', 'users.delete')->firstOrFail();
        $this->put(route('admin.groups.permissions', $group), [
            'permissions' => [$permission->id],
        ])->assertForbidden();
    }

    public function test_group_relationships_and_sync_are_idempotent(): void
    {
        $group = Group::where('slug', 'admin')->firstOrFail();
        $user = User::factory()->create();
        $user->groups()->attach($group);
        $this->assertTrue($user->hasPermission('admin.access'));
        $this->assertTrue($group->users()->whereKey($user->id)->exists());
        $this->assertTrue(Permission::where('slug', 'admin.access')->firstOrFail()->groups()->whereKey($group->id)->exists());
        $this->artisan('permissions:sync')->assertSuccessful();
        $this->artisan('permissions:sync')->assertSuccessful();
        $this->assertDatabaseCount('permissions', count(collect(config('permissions'))->flatten()));
    }
}
