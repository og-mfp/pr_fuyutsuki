<?php

namespace Tests\Feature;

use App\Models\AppSetting;
use App\Models\Group;
use App\Models\User;
use App\Services\SettingsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApplicationConfigurationTest extends TestCase
{
    use RefreshDatabase;

    public function test_configuration_requires_protected_role_even_with_admin_access(): void
    {
        $this->get(route('admin.configuration.index'))->assertRedirect(route('login'));
        $normal = User::factory()->create();
        $this->actingAs($normal)->get(route('admin.configuration.index'))->assertForbidden();
        $normal->groups()->attach(Group::where('slug', 'admin')->firstOrFail());
        $this->get(route('admin.configuration.index'))->assertForbidden();
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $this->actingAs($super)->get(route('admin.configuration.index'))->assertOk();
    }

    public function test_registered_values_validate_persist_audit_and_invalidate_cache(): void
    {
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $settings = app(SettingsService::class);
        $this->assertSame(config('app.name'), $settings->get('general.display_name'));
        $this->actingAs($super)->put(route('admin.configuration.update', 'general'), ['display_name' => 'Fuyutsuki'])->assertRedirect();
        $this->assertSame('Fuyutsuki', $settings->get('general.display_name'));
        $this->assertDatabaseHas('app_settings', ['key' => 'general.display_name', 'updated_by' => $super->id]);
        $this->assertDatabaseHas('activity_log', ['log_name' => 'configuration', 'description' => 'setting changed']);
        $this->put(route('admin.configuration.update', 'general'), ['display_name' => str_repeat('x', 101)])->assertSessionHasErrors('display_name');
        $this->put(route('admin.configuration.update', 'general'), ['app_key' => 'bad'])->assertSessionHasErrors('app_key');
        $this->assertSame('Fuyutsuki', $settings->get('general.display_name'));
    }

    public function test_registration_role_cannot_grant_privileges(): void
    {
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $this->actingAs($super)->withSession(['auth.password_confirmed_at' => time()])
            ->put(route('admin.configuration.update', 'users'), ['default_role' => 'admin', 'current_password' => 'password'])
            ->assertSessionHasErrors('default_role');
        $this->assertSame('std-user', app(SettingsService::class)->get('users.default_role'));
    }

    public function test_blank_optional_setting_saves_empty_default(): void
    {
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $settings = app(SettingsService::class);

        $this->actingAs($super)->put(route('admin.configuration.update', 'general'), ['description' => ''])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertSame('', $settings->get('general.description'));
        $this->actingAs($super)->put(route('admin.configuration.update', 'general'), ['description' => 'Existing description'])->assertRedirect();
        $this->put(route('admin.configuration.update', 'general'), ['description' => ''])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertSame('', AppSetting::where('key', 'general.description')->firstOrFail()->value);
        $this->assertSame('', $settings->get('general.description'));
    }

    public function test_sensitive_updates_require_password_every_time_and_initialization_is_idempotent(): void
    {
        $super = User::factory()->create();
        $super->groups()->attach(Group::where('slug', 'super-admin')->firstOrFail());
        $this->actingAs($super)->put(route('admin.configuration.update', 'authentication'), ['registration_mode' => 'disabled'])
            ->assertSessionHasErrors('current_password');
        $this->put(route('admin.configuration.update', 'authentication'), ['registration_mode' => 'disabled', 'current_password' => 'wrong'])
            ->assertSessionHasErrors('current_password');
        $this->put(route('admin.configuration.update', 'authentication'), ['registration_mode' => 'disabled', 'current_password' => 'password'])
            ->assertRedirect();
        $this->withSession(['auth.password_confirmed_at' => time()])
            ->put(route('admin.configuration.update', 'authentication'), ['registration_mode' => 'public'])
            ->assertSessionHasErrors('current_password');
        $settings = app(SettingsService::class);
        $settings->initialize();
        $count = AppSetting::count();
        $settings->initialize();
        $this->assertSame($count, AppSetting::count());
        $this->assertSame('disabled', $settings->get('authentication.registration_mode'));
    }
}
