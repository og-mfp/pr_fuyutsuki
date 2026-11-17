<?php

namespace Tests\Feature\Settings;

use App\Models\Group;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ProfileUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_page_is_displayed()
    {
        $user = User::factory()->create();
        $response = $this
            ->actingAs($user)
            ->get(route('profile.edit'));

        $response->assertOk();
    }

    public function test_profile_page_loads_personal_information_for_users_without_profiles(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get(route('profile.edit'))
            ->assertInertia(fn ($page) => $page->loadDeferredProps(fn ($page) => $page
                ->where('personalInformation.full_name', '')
                ->where('personalInformation.date_of_birth', '')));
    }

    public function test_user_can_create_update_and_clear_personal_information(): void
    {
        $user = User::factory()->create();
        $data = [
            'full_name' => 'Example Person',
            'date_of_birth' => '1990-05-12',
            'address' => 'Jakarta',
            'primary_phone' => '+62 812-3456-7890',
            'secondary_phone' => '021-123456',
        ];

        $this->actingAs($user)->patch(route('profile.personal-information.update'), $data)
            ->assertSessionHasNoErrors()->assertRedirect(route('profile.edit'));
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'full_name' => $data['full_name'],
            'full_name' => $data['full_name'],
            'address' => $data['address'],
            'primary_phone' => $data['primary_phone'],
            'secondary_phone' => $data['secondary_phone'],
        ]);
        $this->assertSame('1990-05-12', $user->fresh()->date_of_birth->toDateString());

        $this->patch(route('profile.personal-information.update'), ['full_name' => 'Updated', ...array_slice($data, 1)])
            ->assertSessionHasNoErrors();
        $this->assertSame('Updated', $user->fresh()->full_name);

        $this->patch(route('profile.personal-information.update'), array_fill_keys(array_keys($data), null))
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('users', ['id' => $user->id, 'full_name' => null, 'primary_phone' => null]);
    }

    public function test_personal_information_rejects_future_dates_and_invalid_phone_numbers(): void
    {
        $this->actingAs(User::factory()->create())
            ->patch(route('profile.personal-information.update'), [
                'date_of_birth' => now()->addDay()->toDateString(),
                'primary_phone' => 'not a phone',
            ])
            ->assertSessionHasErrors(['date_of_birth', 'primary_phone']);

        $this->patch(route('profile.personal-information.update'), ['date_of_birth' => 'not-a-date'])
            ->assertSessionHasErrors('date_of_birth');
    }

    public function test_personal_information_is_self_service_and_does_not_change_account_security(): void
    {
        $user = User::factory()->create(['two_factor_secret' => 'secret']);
        $group = Group::create(['name' => 'Member', 'slug' => 'member']);
        $user->groups()->attach($group);
        $password = $user->password;

        $this->actingAs($user)->patch(route('profile.personal-information.update'), [
            'full_name' => 'Private Name', 'user_id' => $user->id + 1,
        ])->assertSessionHasNoErrors();

        $this->assertSame('Private Name', $user->fresh()->full_name);
        $this->assertSame('secret', $user->fresh()->two_factor_secret);
        $this->assertNull($user->fresh()->frozen_at);
        $this->assertSame($password, $user->fresh()->password);
        $this->assertSame([$group->id], $user->fresh()->groups->pluck('id')->all());

        auth()->logout();
        $this->patch(route('profile.personal-information.update'), ['full_name' => 'No'])->assertRedirect(route('login'));
    }

    public function test_profile_information_can_be_updated()
    {
        $user = User::factory()->create();
        $this->authorizeSecurityChange($user, 'profile.update', ['name' => 'Test User', 'email' => 'test@example.com']);

        $response = $this
            ->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'Test User',
                'email' => 'test@example.com',
                'current_password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile.edit'));

        $user->refresh();

        $this->assertSame('Test User', $user->name);
        $this->assertSame('test@example.com', $user->email);
        $this->assertNull($user->email_verified_at);
    }

    public function test_email_verification_status_is_unchanged_when_the_email_address_is_unchanged()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'Test User',
                'email' => $user->email,
                'current_password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile.edit'));

        $this->assertNotNull($user->refresh()->email_verified_at);
    }

    public function test_email_change_requires_a_security_challenge(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->patch(route('profile.update'), [
            'name' => 'Changed Name', 'email' => 'attacker@example.com',
        ])->assertForbidden();
        $this->assertSame($user->email, $user->fresh()->email);

        $this->patch(route('profile.update'), [
            'name' => 'Changed Name', 'email' => 'attacker@example.com', 'current_password' => 'wrong',
        ])->assertForbidden();
        $this->assertSame($user->email, $user->fresh()->email);
    }

    public function test_email_change_revokes_other_database_sessions(): void
    {
        $user = User::factory()->create();
        $oldRememberToken = $user->getRememberToken();
        DB::table('sessions')->insert(['id' => 'previous-login', 'user_id' => $user->id, 'payload' => 'data', 'last_activity' => time()]);
        config(['session.driver' => 'database']);

        $this->authorizeSecurityChange($user, 'profile.update', ['name' => $user->name, 'email' => 'new@example.com']);

        $this->actingAs($user)->patch(route('profile.update'), [
            'name' => $user->name, 'email' => 'new@example.com', 'current_password' => 'password',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertSame('new@example.com', $user->fresh()->email);
        $this->assertNotSame($oldRememberToken, $user->fresh()->getRememberToken());
        $this->assertDatabaseMissing('sessions', ['id' => 'previous-login']);
    }

    public function test_owner_cannot_delete_own_account(): void
    {
        $user = $this->installationOwner();

        $this->actingAs($user)->delete(route('profile.destroy'), ['password' => 'password'])
            ->assertForbidden();

        $this->assertNotNull($user->fresh());
        $this->assertAuthenticatedAs($user);
    }

    public function test_last_administrator_cannot_delete_own_account(): void
    {
        $user = $this->privilegedUser();

        $this->actingAs($user)->delete(route('profile.destroy'), ['password' => 'password'])
            ->assertSessionHasErrors('groups');

        $this->assertNotNull($user->fresh());
        $this->assertAuthenticatedAs($user);
    }

    public function test_user_can_delete_their_account()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->delete(route('profile.destroy'), [
                'password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('home'));

        $this->assertGuest();
        $this->assertNull($user->fresh());
    }

    public function test_correct_password_must_be_provided_to_delete_account()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from(route('profile.edit'))
            ->delete(route('profile.destroy'), [
                'password' => 'wrong-password',
            ]);

        $response
            ->assertSessionHasErrors('password')
            ->assertRedirect(route('profile.edit'));

        $this->assertNotNull($user->fresh());
    }
}
