<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Security\RiskCounterService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Fortify\Features;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered()
    {
        $this->installationOwner();
        $response = $this->get(route('login'));

        $response->assertOk();
    }

    public function test_users_can_authenticate_using_the_login_screen()
    {
        $user = User::factory()->create();
        $this->get(route('login'));
        $sessionId = session()->getId();

        $response = $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $this->assertNotSame($sessionId, session()->getId());
        $response->assertSessionHas('auth.maintenance_session_version', 0);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_users_with_two_factor_enabled_are_redirected_to_two_factor_challenge()
    {
        $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);

        $user = User::factory()->withTwoFactor()->create();

        $response = $this->post(route('login'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $response->assertRedirect(route('two-factor.login'));
        $response->assertSessionHas('login.id', $user->id);
        $this->assertGuest();
    }

    public function test_users_can_not_authenticate_with_invalid_password()
    {
        $user = User::factory()->create();

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_users_can_logout()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('logout'));

        $response->assertRedirect(route('home'));

        $this->assertGuest();
    }

    public function test_users_are_rate_limited()
    {
        $user = User::factory()->create();

        $key = app(RiskCounterService::class)->key('login-identity-ip', $user->email.'|127.0.0.1');
        RateLimiter::increment(md5('login'.$key), amount: 5);

        $response = $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $response->assertTooManyRequests();
    }

    public function test_rate_limited_inertia_login_renders_error_and_preserves_retry_headers(): void
    {
        $user = User::factory()->create();
        $key = app(RiskCounterService::class)->key('login-identity-ip', $user->email.'|127.0.0.1');
        RateLimiter::increment(md5('login'.$key), amount: 5);

        foreach ([true, false] as $debug) {
            config(['app.debug' => $debug]);
            $this->withHeaders(['X-Inertia' => 'true', 'Accept' => 'text/html, application/xhtml+xml'])
                ->post(route('login.store'), ['email' => $user->email, 'password' => 'wrong-password'])
                ->assertTooManyRequests()
                ->assertHeader('X-Inertia', 'true')
                ->assertHeader('Retry-After')
                ->assertHeader('X-RateLimit-Limit', '5')
                ->assertHeader('X-RateLimit-Remaining', '0')
                ->assertJsonPath('component', 'errors/Index')
                ->assertJsonPath('props.status', 429);
        }
    }
}
