<?php

namespace Tests\Feature;

use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Database\Seeders\RbacSeeder;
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

    public function test_user_manager_cannot_take_over_a_more_privileged_account(): void
    {
        $manager = $this->admin(['users.update']);
        $target = $this->admin(['users.delete']);
        $ordinary = User::factory()->create();

        $this->actingAs($manager)->put(route('admin.users.update', $target), [
            'name' => $target->name, 'email' => 'manager-controlled@example.com',
        ])->assertForbidden();
        $this->put(route('admin.users.update', $ordinary), [
            'name' => $ordinary->name, 'email' => 'manager-controlled@example.com',
        ])->assertForbidden();
        $this->post(route('admin.users.password-reset', $target))->assertForbidden();
        $this->put(route('admin.users.freeze', $target))->assertForbidden();

        $this->assertSame($target->email, $target->fresh()->email);
        $this->assertSame($ordinary->email, $ordinary->fresh()->email);
        $this->assertNull($target->fresh()->frozen_at);
    }

    public function test_super_administrator_must_confirm_password_to_change_account_email(): void
    {
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $target = User::factory()->create();

        $this->actingAs($super)->put(route('admin.users.update', $target), [
            'name' => $target->name, 'email' => 'new@example.com',
        ])->assertSessionHasErrors('current_password');
        $this->assertSame($target->email, $target->fresh()->email);

        $this->put(route('admin.users.update', $target), [
            'name' => $target->name, 'email' => 'new@example.com', 'current_password' => 'password',
        ])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertSame('new@example.com', $target->fresh()->email);
        $this->assertNull($target->fresh()->email_verified_at);
    }

    public function test_user_table_receives_all_users_for_client_side_controls(): void
    {
        $viewer = $this->admin(['users.view']);
        User::factory()->count(21)->create();

        $this->actingAs($viewer)->get(route('admin.users.index'))
            ->assertInertia(fn ($page) => $page
                ->component('admin/Users')
                ->has('users', 22)
                ->has('users.0.groups'));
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
        $this->actingAs($manager)->delete(route('admin.groups.destroy', Group::where('slug', 'super-admin')->firstOrFail()))->assertForbidden();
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
        $group = Group::where('slug', 'super-admin')->firstOrFail();
        $user = User::factory()->create();
        $user->groups()->attach($group);
        $this->assertTrue($user->hasPermission('admin.access'));
        $this->assertTrue($group->users()->whereKey($user->id)->exists());
        $this->assertTrue(Permission::where('slug', 'admin.access')->firstOrFail()->groups()->whereKey($group->id)->exists());
        $this->artisan('permissions:sync')->assertSuccessful();
        $this->artisan('permissions:sync')->assertSuccessful();
        $this->assertDatabaseCount('permissions', count(collect(config('permissions'))->flatten()));
    }

    public function test_inactive_and_frozen_permissions_never_authorize(): void
    {
        $admin = $this->admin(['users.view']);
        $stale = Permission::create(['name' => 'Retired', 'slug' => 'retired.view']);
        $admin->groups()->firstOrFail()->permissions()->attach($stale);
        $this->assertFalse($admin->hasPermission('retired.view'));
        $this->assertNotContains('retired.view', $admin->permissionSlugs());
        $admin->forceFill(['frozen_at' => now()])->save();
        $this->assertFalse($admin->hasPermission('users.view'));
        $this->assertSame([], $admin->permissionSlugs());
    }

    public function test_assigner_can_preserve_but_cannot_remove_or_grant_restricted_permissions(): void
    {
        $admin = $this->admin(['permissions.assign', 'users.view']);
        $group = Group::create(['name' => 'Mixed', 'slug' => 'mixed']);
        $restricted = Permission::where('slug', 'users.delete')->firstOrFail();
        $allowed = Permission::where('slug', 'users.view')->firstOrFail();
        $group->permissions()->attach($restricted);

        $this->actingAs($admin)->put(route('admin.groups.permissions', $group), [
            'permissions' => [$restricted->id, $allowed->id],
        ])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertCount(2, $group->fresh()->permissions);
        $this->put(route('admin.groups.permissions', $group), [
            'permissions' => [$allowed->id],
        ])->assertForbidden();
        $this->assertCount(2, $group->fresh()->permissions);
    }

    public function test_membership_changes_preserve_restricted_groups_and_require_assignment_permission(): void
    {
        $admin = $this->admin(['users.update', 'permissions.assign', 'users.view']);
        $target = User::factory()->create();
        $restricted = Group::create(['name' => 'Restricted', 'slug' => 'restricted']);
        $restricted->permissions()->attach(Permission::where('slug', 'users.delete')->firstOrFail());
        $allowed = Group::create(['name' => 'Readers', 'slug' => 'readers']);
        $allowed->permissions()->attach(Permission::where('slug', 'users.view')->firstOrFail());
        $target->groups()->attach($restricted);
        $profile = ['name' => 'Updated', 'email' => $target->email];

        $this->actingAs($admin)->put(route('admin.users.update', $target), [
            ...$profile, 'groups' => [$restricted->id, $allowed->id],
        ])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertCount(2, $target->fresh()->groups);
        $this->put(route('admin.users.update', $target), [
            ...$profile, 'groups' => [$allowed->id],
        ])->assertForbidden();
        $this->assertCount(2, $target->fresh()->groups);
        $this->actingAs($this->admin(['users.update']))->put(route('admin.users.update', $target), $profile)
            ->assertRedirect()->assertSessionHasNoErrors();
        $this->assertCount(2, $target->fresh()->groups);
        $this->put(route('admin.users.update', $target), [...$profile, 'groups_present' => true])
            ->assertForbidden();
    }

    public function test_group_permission_changes_cannot_remove_own_admin_access(): void
    {
        $admin = $this->admin(['permissions.assign']);
        $this->admin();
        $group = $admin->groups()->firstOrFail();
        $this->actingAs($admin)->put(route('admin.groups.permissions', $group), [
            'permissions' => [Permission::where('slug', 'permissions.assign')->firstOrFail()->id],
        ])->assertForbidden();
        $this->assertTrue($admin->fresh()->hasPermission('admin.access'));
    }

    public function test_user_creation_cannot_assign_unheld_group_permissions(): void
    {
        $admin = $this->admin(['users.create', 'permissions.assign']);
        $this->actingAs($admin)->post(route('admin.users.store'), [
            'name' => 'Escalation', 'email' => 'escalation@example.com',
            'password' => 'password', 'password_confirmation' => 'password',
            'groups' => [Group::where('slug', 'super-admin')->firstOrFail()->id],
        ])->assertForbidden();
        $this->assertDatabaseMissing('users', ['email' => 'escalation@example.com']);
    }

    public function test_default_groups_and_super_administrator_protection(): void
    {
        $this->assertEqualsCanonicalizing(['super-admin', 'admin', 'std-user'], Group::pluck('slug')->all());
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $admin = User::factory()->create();
        $admin->groups()->attach(Group::where('slug', 'admin')->firstOrFail());
        $this->assertTrue($super->hasPermission('permissions.assign'));
        $this->assertTrue($admin->hasPermission('permissions.assign'));
        $this->assertTrue($admin->hasPermission('groups.create'));
        $this->assertSame(0, Group::where('slug', 'std-user')->firstOrFail()->permissions()->count());
        $this->actingAs($admin)->put(route('admin.users.update', $super), ['name' => 'Changed', 'email' => $super->email])->assertForbidden();
        $this->delete(route('admin.users.destroy', $super))->assertForbidden();
        $this->put(route('admin.users.freeze', $super))->assertForbidden();
        $this->post(route('admin.users.password-reset', $super))->assertForbidden();
        $this->seed(RbacSeeder::class);
        $this->assertDatabaseCount('groups', 3);
    }

    public function test_administrator_manages_ordinary_roles_but_cannot_change_privileged_roles(): void
    {
        $admin = User::factory()->create();
        $admin->groups()->attach(Group::where('slug', 'admin')->firstOrFail());
        $this->actingAs($admin)->post(route('admin.groups.store'), [
            'name' => 'Support', 'slug' => 'support',
        ])->assertRedirect();
        $support = Group::where('slug', 'support')->firstOrFail();
        $view = Permission::where('slug', 'users.view')->firstOrFail();
        $this->put(route('admin.groups.permissions', $support), ['permissions' => [$view->id]])->assertRedirect();
        $this->assertTrue($support->fresh()->permissions()->where('slug', 'users.view')->exists());
        $access = Permission::where('slug', 'admin.access')->firstOrFail();
        $this->put(route('admin.groups.permissions', $support), ['permissions' => [$view->id, $access->id]])->assertForbidden();
        $this->put(route('admin.groups.permissions', Group::where('slug', 'admin')->firstOrFail()), ['permissions' => []])->assertForbidden();
        $this->put(route('admin.groups.permissions', Group::where('slug', 'super-admin')->firstOrFail()), ['permissions' => []])->assertForbidden();

        $peer = User::factory()->create();
        $this->put(route('admin.users.update', $peer), [
            'name' => $peer->name, 'email' => $peer->email,
            'groups' => [Group::where('slug', 'admin')->firstOrFail()->id],
        ])->assertRedirect();
        $this->assertTrue($peer->fresh()->groups()->where('slug', 'admin')->exists());
        $this->put(route('admin.users.update', $peer), [
            'name' => $peer->name, 'email' => $peer->email,
            'groups' => [Group::where('slug', 'super-admin')->firstOrFail()->id],
        ])->assertForbidden();
    }

    public function test_last_super_administrator_cannot_be_frozen_or_demoted(): void
    {
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $peer = User::factory()->create();
        $peer->groups()->attach(Group::where('slug', 'admin')->firstOrFail());
        $this->actingAs($super)->put(route('admin.users.update', $super), [
            'name' => $super->name, 'email' => $super->email, 'groups' => [Group::where('slug', 'admin')->firstOrFail()->id],
        ])->assertSessionHasErrors('groups');
        $this->put(route('admin.users.freeze', $super))->assertForbidden();
        $this->put(route('admin.users.freeze', $peer))->assertRedirect();
    }
}
