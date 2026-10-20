<?php

namespace Tests\Feature\Settings;

use App\Models\Group;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
            ->assertInertia(fn ($page) => $page->where('personalInformation.full_name', '')
                ->where('personalInformation.date_of_birth', ''));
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
        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'full_name' => $data['full_name'],
            'address' => $data['address'],
            'primary_phone' => $data['primary_phone'],
            'secondary_phone' => $data['secondary_phone'],
        ]);
        $this->assertSame('1990-05-12', $user->profile()->firstOrFail()->date_of_birth->toDateString());

        $this->patch(route('profile.personal-information.update'), ['full_name' => 'Updated', ...array_slice($data, 1)])
            ->assertSessionHasNoErrors();
        $this->assertSame('Updated', $user->profile()->firstOrFail()->full_name);

        $this->patch(route('profile.personal-information.update'), array_fill_keys(array_keys($data), null))
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('user_profiles', ['user_id' => $user->id, 'full_name' => null, 'primary_phone' => null]);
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

        $this->assertSame($user->id, $user->profile()->firstOrFail()->user_id);
        $this->assertSame('secret', $user->fresh()->two_factor_secret);
        $this->assertNull($user->fresh()->frozen_at);
        $this->assertSame($password, $user->fresh()->password);
        $this->assertSame([$group->id], $user->fresh()->groups->pluck('id')->all());

        auth()->logout();
        $this->patch(route('profile.personal-information.update'), ['full_name' => 'No'])->assertRedirect(route('login'));
    }

    public function test_profile_user_id_is_unique(): void
    {
        $user = User::factory()->create();
        $user->profile()->create(['full_name' => 'First']);

        $this->expectException(QueryException::class);
        $user->profile()->create(['full_name' => 'Second']);
    }

    public function test_profile_information_can_be_updated()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'Test User',
                'email' => 'test@example.com',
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
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile.edit'));

        $this->assertNotNull($user->refresh()->email_verified_at);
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
