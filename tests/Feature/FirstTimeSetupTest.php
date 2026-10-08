<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\InstallationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class FirstTimeSetupTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->isolateInstallationStorage();
    }

    public function test_first_time_setup_creates_the_only_superuser(): void
    {
        $this->get(route('setup.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('setup/Index')
                ->where('checks.0.ready', true)
                ->where('checks.1.ready', true)
                ->where('checks.2.ready', true)
                ->where('checks.3.ready', true)
                ->where('checks.4.ready', true)
                ->where('checks.5.ready', true));

        $response = $this->post(route('setup.store'), [
            'name' => 'Super User',
            'email' => 'admin@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $user = User::query()->sole();

        $response->assertRedirect(route('dashboard'));
        $this->assertAuthenticatedAs($user);
        $this->assertTrue($user->groups()->where('slug', 'super-admin')->exists());
        $this->assertTrue($user->can('access-admin'));
        $this->assertDatabaseCount('installation_metadata', 1);
        $this->assertFileExists(storage_path('app/private/installed.lock'));
    }

    public function test_setup_closes_after_the_first_user_exists(): void
    {
        app(InstallationService::class)->install([
            'name' => 'Super User',
            'email' => 'admin@example.com',
            'password' => 'password',
        ]);

        $this->get(route('setup.create'))->assertRedirect(route('login'));

        $this->post(route('setup.store'), [
            'name' => 'Another Admin',
            'email' => 'another@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertRedirect(route('login'));

        $this->assertDatabaseCount('users', 1);
    }

    public function test_registration_cannot_bypass_first_time_setup(): void
    {
        $this->post(route('register.store'), [
            'name' => 'Member',
            'email' => 'member@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseEmpty('users');
    }

    public function test_both_installation_markers_are_required(): void
    {
        $installation = app(InstallationService::class);

        DB::table('installation_metadata')->insert([
            'id' => 1,
            'installed_at' => now(),
        ]);

        $this->assertFalse($installation->isInstalled());

        DB::table('installation_metadata')->delete();
        file_put_contents(storage_path('app/private/installed.lock'), '{}');

        $this->assertFalse($installation->isInstalled());
    }

    public function test_existing_users_block_a_new_installation(): void
    {
        User::factory()->create();

        $checks = app(InstallationService::class)->checks();

        $this->assertFalse($checks[5]['ready']);
        $this->assertTrue(app(InstallationService::class)->isInstalled());
        $this->get(route('home'))->assertOk();
        $this->get(route('setup.create'))->assertRedirect(route('login'));
    }

    protected function tearDown(): void
    {
        @unlink(storage_path('app/private/installed.lock'));

        parent::tearDown();
    }
}
