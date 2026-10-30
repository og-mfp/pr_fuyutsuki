<?php

namespace Tests\Feature;

use App\Models\MaintenanceReconciliation;
use App\Models\MaintenanceWindow;
use App\Models\User;
use App\Services\MaintenanceManagementService;
use Illuminate\Console\Events\CommandFinished;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Spatie\Activitylog\ActivityLogger;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;
use Tests\TestCase;

class MaintenanceManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        try {
            app()->maintenanceMode()->deactivate();
        } catch (\Throwable) {
        }
        parent::tearDown();
    }

    public function test_owner_sees_health_and_settings_on_maintenance_page(): void
    {
        $owner = $this->installationOwner();

        $this->actingAs($owner)->get(route('admin.maintenance.index'))
            ->assertOk()->assertInertia(fn ($page) => $page
                ->component('admin/Maintenance')
                ->has('health.database')
                ->has('health.queue.worker_status')
                ->has('settings.heading')
                ->has('windows.data'));

        $this->get(route('admin.configuration.index'))->assertInertia(fn ($page) => $page
            ->missing('health')->missing('settings.health_maintenance'));
    }

    public function test_owner_receives_inconsistency_dialog_once_per_session(): void
    {
        $owner = $this->installationOwner();
        MaintenanceWindow::create([
            'title' => 'Incomplete', 'type' => 'other', 'reason' => 'Incident', 'public_message' => 'Notice',
            'scheduled_start_at' => now()->subHour(), 'scheduled_end_at' => now()->addHour(),
            'status' => 'in_progress', 'published' => false,
        ]);

        $this->actingAs($owner)->get(route('dashboard'))->assertInertia(fn ($page) => $page->where('maintenanceWarning', true));
        $this->get(route('dashboard'))->assertInertia(fn ($page) => $page->where('maintenanceWarning', false));
    }

    public function test_administrator_without_system_settings_access_cannot_modify_maintenance(): void
    {
        $actor = $this->privilegedUser();
        $window = MaintenanceWindow::create([
            'title' => 'Release', 'type' => 'deployment', 'reason' => 'Upgrade', 'public_message' => 'Brief outage',
            'scheduled_start_at' => now()->addHour(), 'scheduled_end_at' => now()->addHours(2),
            'status' => 'scheduled', 'published' => false,
        ]);

        $this->actingAs($actor)->get(route('admin.maintenance.index'))->assertForbidden();
        $this->put(route('admin.maintenance.update', $window), ['current_password' => 'password'])->assertForbidden();
        $this->delete(route('admin.maintenance.destroy', $window), ['current_password' => 'password'])->assertForbidden();
        $this->post(route('admin.maintenance.reconcile'), ['explanation' => 'Accept', 'current_password' => 'password'])->assertForbidden();
        $this->assertSame('scheduled', $window->fresh()->status);
    }

    public function test_emergency_cli_requires_reason_and_completes_idempotently(): void
    {
        config(['app.maintenance.driver' => 'array']);
        $this->artisan('maintenance:begin', ['--emergency' => true])->assertExitCode(1);
        $this->assertFalse(app()->maintenanceMode()->active());

        $this->artisan('maintenance:begin', ['--emergency' => true, '--reason' => 'Security patch'])->assertExitCode(0);
        $this->assertTrue(app()->maintenanceMode()->active());
        $this->artisan('maintenance:end', ['--summary' => 'Patch verified'])->assertExitCode(0);
        $this->assertFalse(app()->maintenanceMode()->active());
        $this->assertDatabaseHas('maintenance_windows', ['type' => 'emergency', 'status' => 'completed']);
        $this->artisan('maintenance:end', ['--summary' => 'Retry'])->assertExitCode(1);
    }

    public function test_begin_reports_missing_window_with_actionable_guidance(): void
    {
        $this->artisan('maintenance:begin', ['--window' => 1])
            ->expectsOutputToContain('Maintenance window 1 not found')
            ->assertExitCode(1);
    }

    public function test_planned_window_rejects_conflicts_and_tracks_cli_transitions(): void
    {
        $now = Carbon::now();
        $first = app(MaintenanceManagementService::class)->create([
            'title' => 'Release', 'type' => 'deployment', 'reason' => 'Schema update', 'public_message' => 'Brief outage',
            'scheduled_start_at' => $now->copy()->addHours(2)->format('Y-m-d H:i'),
            'scheduled_end_at' => $now->copy()->addHours(3)->format('Y-m-d H:i'), 'published' => true,
        ], null);
        try {
            app(MaintenanceManagementService::class)->create([
                'title' => 'Overlap', 'type' => 'database', 'reason' => 'Reason', 'public_message' => 'Notice',
                'scheduled_start_at' => $now->copy()->addHours(2)->addMinutes(30)->format('Y-m-d H:i'),
                'scheduled_end_at' => $now->copy()->addHours(4)->format('Y-m-d H:i'), 'published' => true,
            ], null);
            $this->fail('Overlapping windows must be rejected.');
        } catch (ValidationException) {
            $this->assertDatabaseCount('maintenance_windows', 1);
        }

        config(['app.maintenance.driver' => 'array']);
        $first->update(['scheduled_start_at' => now()->subMinute(), 'scheduled_end_at' => now()->addHour()]);
        $this->artisan('maintenance:begin', ['--window' => $first->id])->assertExitCode(0);
        $this->artisan('maintenance:end', ['--summary' => 'Deployment verified'])->assertExitCode(0);
        $this->assertDatabaseHas('maintenance_windows', ['id' => $first->id, 'status' => 'completed']);
    }

    public function test_late_maintenance_requires_explicit_override(): void
    {
        config(['app.maintenance.driver' => 'array']);
        $window = MaintenanceWindow::create([
            'title' => 'Late deployment', 'type' => 'deployment', 'reason' => 'Deploy',
            'public_message' => 'Planned work', 'scheduled_start_at' => now()->subHours(2),
            'scheduled_end_at' => now()->subHour(), 'status' => 'scheduled', 'published' => false,
        ]);

        $this->artisan('maintenance:begin', ['--window' => $window->id])->assertExitCode(1);
        $this->assertFalse(app()->maintenanceMode()->active());
        $this->artisan('maintenance:begin', ['--window' => $window->id, '--override' => true])->assertExitCode(0);
        $this->artisan('maintenance:end', ['--summary' => 'Completed'])->assertExitCode(0);
    }

    public function test_maintenance_schedule_uses_user_timezone_and_stores_utc(): void
    {
        $start = Carbon::now('Asia/Jakarta')->addHours(3)->startOfMinute();
        $window = app(MaintenanceManagementService::class)->create([
            'title' => 'Timezone check', 'type' => 'deployment', 'reason' => 'Test', 'public_message' => 'Test',
            'scheduled_start_at' => $start->format('Y-m-d H:i'),
            'scheduled_end_at' => $start->copy()->addHour()->format('Y-m-d H:i'), 'published' => false,
        ], User::factory()->create(), 'Asia/Jakarta');

        $this->assertSame('UTC', config('app.timezone'));
        $this->assertTrue($window->scheduled_start_at->equalTo($start->utc()));
    }

    public function test_schedule_update_cannot_move_start_into_the_past(): void
    {
        $actor = User::factory()->create();
        $data = [
            'title' => 'Release', 'type' => 'deployment', 'reason' => 'Upgrade', 'public_message' => 'Brief outage',
            'scheduled_start_at' => now()->addHours(2)->toDateTimeString(),
            'scheduled_end_at' => now()->addHours(3)->toDateTimeString(), 'published' => false,
        ];
        $window = app(MaintenanceManagementService::class)->create($data, $actor);
        $data['scheduled_start_at'] = now()->subMinute()->toDateTimeString();

        try {
            app(MaintenanceManagementService::class)->update($window, $data, $actor);
            $this->fail('A past start should be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('scheduled_start_at', $exception->errors());
        }
        $this->assertSame('scheduled', $window->fresh()->status);
        $this->assertTrue($window->fresh()->scheduled_start_at->isFuture());
    }

    public function test_published_upcoming_announcement_is_shared_without_internal_reason(): void
    {
        MaintenanceWindow::create([
            'title' => 'Database upgrade', 'type' => 'database', 'reason' => 'Private migration details',
            'public_message' => 'Database maintenance is planned.', 'scheduled_start_at' => now()->addHours(2),
            'scheduled_end_at' => now()->addHours(3), 'status' => 'scheduled', 'published' => true,
        ]);
        MaintenanceWindow::create([
            'title' => 'Cancelled work', 'type' => 'other', 'reason' => 'Private', 'public_message' => 'Do not show',
            'scheduled_start_at' => now()->addHours(2), 'scheduled_end_at' => now()->addHours(3), 'status' => 'cancelled', 'published' => true,
        ]);

        $this->get(route('login'))->assertOk()->assertInertia(fn ($page) => $page
            ->has('maintenanceAnnouncements', 1)
            ->where('maintenanceAnnouncements.0.public_message', 'Database maintenance is planned.')
            ->missing('maintenanceAnnouncements.0.reason'));

        $user = User::factory()->create(['email_verified_at' => now()]);
        $this->actingAs($user)->get(route('dashboard'))->assertInertia(fn ($page) => $page
            ->has('maintenanceAnnouncements', 1)
            ->missing('maintenanceAnnouncements.0.reason'));
    }

    public function test_native_down_and_up_remain_available_and_untracked_completion_is_detected(): void
    {
        config(['app.maintenance.driver' => 'array']);
        Log::spy();
        $this->artisan('down', ['--retry' => 30])->assertExitCode(0);
        $this->assertTrue(app()->maintenanceMode()->active());
        Event::dispatch(new CommandFinished('down', new ArrayInput([]), new BufferedOutput, 0));
        Log::shouldHaveReceived('notice')->with('Native Artisan maintenance command finished', \Mockery::on(fn (array $context) => $context['command'] === 'down' && $context['actual_active'] === true))->once();
        $this->assertSame('untracked_activation', app(MaintenanceManagementService::class)->inspect()['state']);
        $this->artisan('maintenance:status')->expectsOutputToContain('untracked_activation')->assertExitCode(0);
        $this->artisan('up')->assertExitCode(0);
        $this->assertFalse(app()->maintenanceMode()->active());
        Event::dispatch(new CommandFinished('up', new ArrayInput([]), new BufferedOutput, 0));
        Log::shouldHaveReceived('notice')->with('Native Artisan maintenance command finished', \Mockery::on(fn (array $context) => $context['command'] === 'up' && $context['actual_active'] === false))->once();
        $this->assertSame('untracked_completion', app(MaintenanceManagementService::class)->inspect()['state']);

        $window = MaintenanceWindow::create([
            'title' => 'External operation', 'type' => 'other', 'reason' => 'Recorded plan', 'public_message' => 'Notice',
            'scheduled_start_at' => now()->subHour(), 'scheduled_end_at' => now()->addHour(), 'started_at' => now()->subMinutes(30),
            'status' => 'in_progress', 'published' => false,
        ]);
        $this->artisan('down')->assertExitCode(0);
        $this->artisan('up')->assertExitCode(0);
        $this->assertSame('untracked_completion', app(MaintenanceManagementService::class)->inspect()['state']);
        $this->assertNull($window->fresh()->ended_at);
    }

    public function test_reconciliation_requires_explanation_and_preserves_observed_evidence(): void
    {
        config(['app.maintenance.driver' => 'array']);
        $this->artisan('down')->assertExitCode(0);
        $this->artisan('maintenance:reconcile')->assertExitCode(1);
        $this->artisan('maintenance:reconcile', ['--explanation' => 'Native down used during incident', '--operator' => 'INC-9'])->assertExitCode(0);

        $record = MaintenanceReconciliation::firstOrFail();
        $this->assertTrue($record->actual_active);
        $this->assertNull($record->native_reason);
        $this->assertNull($record->reconciled_by);
        $this->assertSame('INC-9', $record->operator_identifier);
        $this->assertTrue(app()->maintenanceMode()->active());
        $this->assertTrue(app(MaintenanceManagementService::class)->inspect()['acknowledged']);
    }

    public function test_reconciliation_row_survives_activity_audit_failure(): void
    {
        config(['app.maintenance.driver' => 'array']);
        app()->instance(ActivityLogger::class, $this->failingActivityLogger());
        app()->maintenanceMode()->activate(['reason' => 'native operator context']);

        $this->artisan('maintenance:reconcile', ['--explanation' => 'Accepted native state'])->assertExitCode(0);
        $this->assertDatabaseHas('maintenance_reconciliations', ['explanation' => 'Accepted native state']);
        $this->assertTrue(app()->maintenanceMode()->active());
    }

    public function test_emergency_recovery_survives_activity_audit_failure(): void
    {
        config(['app.maintenance.driver' => 'array']);
        app()->instance(ActivityLogger::class, $this->failingActivityLogger());

        $this->artisan('maintenance:begin', ['--emergency' => true, '--reason' => 'Contain outage'])->assertExitCode(0);
        $this->assertTrue(app()->maintenanceMode()->active());
        $this->artisan('maintenance:end', ['--summary' => 'Recovery verified'])->assertExitCode(0);
        $this->assertFalse(app()->maintenanceMode()->active());
        $this->assertDatabaseHas('maintenance_windows', ['type' => 'emergency', 'status' => 'completed']);
    }

    public function test_emergency_activation_and_recovery_work_without_maintenance_database(): void
    {
        config(['app.maintenance.driver' => 'array']);
        Schema::drop('maintenance_windows');

        $this->artisan('maintenance:begin', ['--emergency' => true, '--reason' => 'Contain outage'])->assertExitCode(0);
        $this->assertTrue(app()->maintenanceMode()->active());
        $this->artisan('maintenance:end', ['--summary' => 'Service restored'])->assertExitCode(0);
        $this->assertFalse(app()->maintenanceMode()->active());
    }

    private function failingActivityLogger(): ActivityLogger
    {
        $logger = \Mockery::mock(ActivityLogger::class);
        $logger->shouldReceive('setLogStatus')->andReturnSelf();
        $logger->shouldReceive('useLog')->andReturnSelf();
        $logger->shouldReceive('causedBy')->andReturnSelf();
        $logger->shouldReceive('withProperties')->andReturnSelf();
        $logger->shouldReceive('log')->andThrow(new \RuntimeException('audit unavailable'));

        return $logger;
    }
}
