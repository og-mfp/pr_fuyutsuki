<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Services\InstallationService;
use App\Services\SettingsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Fortify\Features;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::registration());
        $this->isolateInstallationStorage();
    }

    public function test_registration_screen_can_be_rendered()
    {
        $response = $this->get(route('register'));

        $response->assertOk();
    }

    public function test_new_users_can_register()
    {
        app(InstallationService::class)->install([
            'name' => 'Super User',
            'email' => 'admin@example.com',
            'password' => 'password',
        ]);

        $response = $this->post(route('register.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertAuthenticated();
        $this->assertTrue(User::where('email', 'test@example.com')->firstOrFail()->groups()->where('slug', 'std-user')->exists());
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_disabling_registration_blocks_the_form_and_submission(): void
    {
        $super = app(InstallationService::class)->install([
            'name' => 'Super User', 'email' => 'admin@example.com', 'password' => 'password',
        ]);
        $this->actingAs($super)->withSession(['auth.password_confirmed_at' => time()])
            ->put(route('admin.configuration.update', 'authentication'), ['registration_mode' => 'disabled', 'current_password' => 'password'])
            ->assertRedirect();
        $this->assertSame('disabled', app(SettingsService::class)->get('authentication.registration_mode'));
        $this->post(route('logout'));
        $this->get(route('register'))->assertNotFound();
        $this->post(route('register.store'), [
            'name' => 'Test User', 'email' => 'test@example.com',
            'password' => 'password', 'password_confirmation' => 'password',
        ])->assertSessionHasErrors('email');
        $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
    }

    protected function tearDown(): void
    {
        @unlink(storage_path('app/private/installed.lock'));

        parent::tearDown();
    }
}
