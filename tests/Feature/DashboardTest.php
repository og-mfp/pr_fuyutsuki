<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }
    public function test_partial_reload_skips_shared_authorization_queries(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $version = app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request());
        \Illuminate\Support\Facades\DB::enableQueryLog();
        $this->withHeaders([
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $version,
            'X-Inertia-Partial-Component' => 'Dashboard',
            'X-Inertia-Partial-Data' => 'name',
        ])->get(route('dashboard'))->assertOk()->assertJsonMissingPath('props.auth');
        $partialQueries = collect(\Illuminate\Support\Facades\DB::getQueryLog())->pluck('query');
        $this->assertFalse($partialQueries->contains(fn ($sql) => str_contains($sql, 'select distinct') && str_contains($sql, 'permissions')));

        \Illuminate\Support\Facades\DB::flushQueryLog();
        $this->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => $version, 'X-Inertia-Partial-Component' => '', 'X-Inertia-Partial-Data' => ''])->get(route('dashboard'))
            ->assertOk()->assertJsonPath('props.auth.user.id', $user->id);
        $fullQueries = collect(\Illuminate\Support\Facades\DB::getQueryLog())->pluck('query');
        $this->assertTrue($fullQueries->contains(fn ($sql) => str_contains($sql, 'select distinct') && str_contains($sql, 'permissions')));
    }
}
