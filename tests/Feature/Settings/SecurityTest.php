<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_security_page_is_displayed()
    {
        $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);
        Features::passkeys([
            'confirmPassword' => true,
        ]);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->get(route('security.edit'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/Security')
                ->loadDeferredProps(fn (Assert $page) => $page
                    ->where('canManagePasskeys', true)
                    ->where('passkeys', [])
                    ->where('canManageTwoFactor', true)
                    ->where('twoFactorEnabled', false)),
            );
    }

    public function test_security_page_renders_before_password_confirmation()
    {
        $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

        $user = User::factory()->create();

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);

        $response = $this->actingAs($user)
            ->get(route('security.edit'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('settings/Security')
            ->where('passwordConfirmed', true)
            ->loadDeferredProps(fn (Assert $page) => $page
                ->has('passkeys')
                ->has('trustedDevices')
                ->has('twoFactorEnabled')
                ->has('canManagePasskeys')),
        );
    }

    public function test_security_page_renders_without_two_factor_when_feature_is_disabled()
    {
        $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

        config(['fortify.features' => []]);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->get(route('security.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/Security')
                ->loadDeferredProps(fn (Assert $page) => $page
                    ->where('canManagePasskeys', false)
                    ->where('passkeys', [])
                    ->where('canManageTwoFactor', false)
                    ->missing('twoFactorEnabled')
                    ->missing('requiresConfirmation')),
            );
    }

    public function test_password_can_be_updated()
    {
        $user = User::factory()->create();
        $oldRememberToken = $user->getRememberToken();
        DB::table('sessions')->insert(['id' => 'previous-login', 'user_id' => $user->id, 'payload' => 'data', 'last_activity' => time()]);
        config(['session.driver' => 'database']);
        $this->authorizeSecurityChange($user, 'user-password.update', ['current_password' => 'password', 'password' => 'new-password', 'password_confirmation' => 'new-password']);

        $response = $this
            ->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->from(route('security.edit'))
            ->put(route('user-password.update'), [
                'current_password' => 'password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('security.edit'));

        $this->assertTrue(Hash::check('new-password', $user->refresh()->password));
        $this->assertNotSame($oldRememberToken, $user->getRememberToken());
        $this->assertDatabaseMissing('sessions', ['id' => 'previous-login']);
    }

    public function test_password_cannot_be_updated_without_password_confirmation(): void
    {
        $user = User::factory()->create();
        $oldPassword = $user->password;

        $this->actingAs($user)
            ->from(route('security.edit'))
            ->put(route('user-password.update'), [
                'current_password' => 'password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ])
            ->assertForbidden();

        $this->assertSame($oldPassword, $user->fresh()->password);
    }

    public function test_trusted_device_cannot_be_revoked_without_password_confirmation(): void
    {
        $user = User::factory()->create();
        $device = $user->trustedDevices()->create([
            'token_hash' => hash('sha256', 'secret-token'),
            'name' => 'Browser',
            'first_seen_at' => now(),
            'last_seen_at' => now(),
            'expires_at' => now()->addDay(),
        ]);

        $this->actingAs($user)
            ->delete(route('security.trusted-devices.destroy', $device))
            ->assertForbidden();

        $this->assertNull($device->fresh()->revoked_at);
    }

    public function test_cached_password_confirmation_does_not_authorize_password_change()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->from(route('security.edit'))
            ->put(route('user-password.update'), [
                'current_password' => 'wrong-password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response->assertForbidden();
    }

    public function test_current_password_is_checked_after_the_security_challenge(): void
    {
        $user = User::factory()->create();
        $this->authorizeSecurityChange($user, 'user-password.update', [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

        $this->put(route('user-password.update'), [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertSessionHasErrors('current_password');

        $this->assertTrue(Hash::check('password', $user->fresh()->password));
    }
}
