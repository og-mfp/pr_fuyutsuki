<?php

namespace Tests\Feature;

use App\Dashboard\WidgetRegistry;
use App\Models\User;
use App\Services\SettingsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DashboardEditorTest extends TestCase
{
    use RefreshDatabase;

    public function test_existing_layout_without_sizes_uses_defaults(): void
    {
        $user = User::factory()->create();
        DB::table('dashboard_layouts')->insert([
            'user_id' => $user->id,
            'widgets' => json_encode(['account'], JSON_THROW_ON_ERROR),
        ]);
        $this->actingAs($user)->get('/dashboard')->assertInertia(fn ($page) => $page
            ->where('layout', ['account'])->where('sizes', []));
    }

    public function test_widget_sizes_are_saved_and_invalid_sizes_are_rejected(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->put('/dashboard', ['widgets' => ['account'], 'sizes' => ['account' => '3x4']])->assertRedirect();
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('sizes.account', '3x4'));
        $this->putJson('/dashboard', ['widgets' => ['account'], 'sizes' => ['account' => '100x100']])->assertUnprocessable();
        $this->putJson('/dashboard', ['widgets' => ['account'], 'sizes' => ['administration' => '6x2']])->assertUnprocessable();
        $this->putJson('/dashboard', ['widgets' => [], 'sizes' => ['account' => '6x2']])->assertUnprocessable();
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('sizes.account', '3x4'));
        $this->actingAs(User::factory()->create())->get('/dashboard')->assertInertia(fn ($page) => $page->where('sizes', []));
    }

    public function test_hidden_widget_size_is_not_exposed_and_survives_other_edits(): void
    {
        $user = User::factory()->create();
        $allowed = true;
        app(WidgetRegistry::class)->register('private.widget', 'Private', 'Private widget', function () use (&$allowed) {
            return $allowed;
        });
        $this->actingAs($user)->put('/dashboard', ['widgets' => ['private.widget', 'account'], 'sizes' => ['private.widget' => '6x2', 'account' => '3x4']])->assertRedirect();
        $allowed = false;
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('sizes', ['account' => '3x4']));
        $this->put('/dashboard', ['widgets' => ['account'], 'sizes' => ['account' => '6x2']])->assertRedirect();
        $allowed = true;
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('sizes', ['private.widget' => '6x2', 'account' => '6x2']));
    }

    public function test_demo_widget_can_be_added_and_returns_sample_data(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->get('/dashboard')->assertInertia(fn ($page) => $page
            ->where('widgets.1.id', 'demo.overview')->where('widgets.1.data', null));
        $this->put('/dashboard', ['widgets' => ['demo.overview']])->assertRedirect();
        $this->get('/dashboard')->assertInertia(fn ($page) => $page
            ->where('layout', ['demo.overview'])
            ->where('widgets.1.data.completed', 8)->where('widgets.1.data.pending', 3));
    }

    public function test_administrator_can_reorder_built_in_widgets(): void
    {
        $user = $this->privilegedUser();
        $this->actingAs($user)->get('/dashboard')->assertInertia(fn ($page) => $page
            ->where('layout', ['account', 'administration'])->has('widgets', 3));
        $this->put('/dashboard', ['widgets' => ['administration', 'account']])->assertRedirect();
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('layout', ['administration', 'account']));
    }

    public function test_layout_is_saved_per_user_and_can_be_empty(): void
    {
        $first = User::factory()->create();
        $second = User::factory()->create();
        $this->actingAs($first)->put('/dashboard', ['widgets' => []])->assertRedirect();
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('layout', []));
        $this->actingAs($second)->get('/dashboard')->assertInertia(fn ($page) => $page->where('layout', ['account']));
        $this->actingAs($first)->put('/dashboard', ['widgets' => ['account']])->assertRedirect();
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('layout', ['account']));
    }

    public function test_validation_rejects_unknown_unauthorized_duplicate_and_impersonation_inputs(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        foreach ([['missing'], ['administration'], ['account', 'account']] as $widgets) {
            $this->putJson('/dashboard', compact('widgets'))->assertUnprocessable()->assertJsonValidationErrors('widgets.0');
        }
        $this->putJson('/dashboard', ['widgets' => ['key' => 'account']])->assertUnprocessable()->assertJsonValidationErrors('widgets');
        $this->putJson('/dashboard', ['widgets' => [], 'user_id' => 99])->assertUnprocessable()->assertJsonValidationErrors('user_id');
        $this->putJson('/dashboard', ['widgets' => [], 'user_id' => null])->assertUnprocessable()->assertJsonValidationErrors('user_id');
        $this->putJson('/dashboard', [])->assertUnprocessable()->assertJsonValidationErrors('widgets');
    }

    public function test_unavailable_widget_is_preserved_without_exposing_its_data(): void
    {
        $user = User::factory()->create();
        $registry = app(WidgetRegistry::class);
        $allowed = true;
        $registry->register('reports', 'Reports', 'Private reports', function () use (&$allowed) {
            return $allowed;
        }, fn () => ['secret' => 'sensitive']);
        $this->actingAs($user)->put('/dashboard', ['widgets' => ['reports', 'account']])->assertRedirect();
        $allowed = false;
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('layout', ['account'])->has('widgets', 2));
        $this->put('/dashboard', ['widgets' => []])->assertRedirect();
        $allowed = true;
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('layout', ['reports'])->where('widgets.2.data.secret', 'sensitive'));
    }

    public function test_only_selected_authorized_widgets_load_data_on_full_and_partial_requests(): void
    {
        $user = User::factory()->create();
        $registry = app(WidgetRegistry::class);
        $calls = ['selected' => 0, 'unselected' => 0, 'forbidden' => 0];
        foreach (array_keys($calls) as $id) {
            $registry->register($id, ucfirst($id), 'Widget description', fn () => $id !== 'forbidden', function () use (&$calls, $id) {
                $calls[$id]++;

                return ['value' => $id];
            });
        }
        $this->actingAs($user)->put('/dashboard', ['widgets' => ['selected']])->assertRedirect();
        $assertWidgets = fn ($page) => $page->has('widgets', 4)
            ->where('widgets.2.id', 'selected')->where('widgets.2.data.value', 'selected')
            ->where('widgets.3.id', 'unselected')->where('widgets.3.label', 'Unselected')
            ->where('widgets.3.description', 'Widget description')->where('widgets.3.data', null);
        $response = $this->get('/dashboard');
        $response->assertInertia($assertWidgets);
        $this->assertSame(['selected' => 1, 'unselected' => 0, 'forbidden' => 0], $calls);
        $this->get('/dashboard', ['X-Inertia' => 'true', 'X-Inertia-Version' => $response->viewData('page')['version'], 'X-Inertia-Partial-Component' => 'Dashboard', 'X-Inertia-Partial-Data' => 'widgets'])
            ->assertOk()->assertJsonPath('props.widgets.2.data.value', 'selected')
            ->assertJsonPath('props.widgets.3.data', null)->assertJsonMissingPath('props.layout');
        $this->assertSame(['selected' => 2, 'unselected' => 0, 'forbidden' => 0], $calls);
    }

    public function test_dashboard_write_requires_authentication_and_verification(): void
    {
        $this->put('/dashboard', ['widgets' => []])->assertRedirect(route('login'));
        $user = User::factory()->unverified()->create();
        app(SettingsService::class)->update('users', ['email_confirmation_required' => true], $user);
        $this->actingAs($user)->put('/dashboard', ['widgets' => []])->assertRedirect(route('verification.notice'));
    }

    public function test_default_dashboard_exposes_only_authorized_widgets(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->get(route('dashboard'))->assertInertia(fn ($page) => $page
            ->component('Dashboard')
            ->where('layout', ['account'])
            ->has('widgets', 2)
            ->where('widgets.0.id', 'account')
            ->where('widgets.0.label', 'Your account')
            ->where('widgets.0.description', 'Manage your profile and account settings.')
            ->where('widgets.0.data', null));
    }
}
