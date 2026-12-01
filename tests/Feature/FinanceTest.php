<?php

namespace Tests\Feature;

use App\Finance\Entry;
use App\Finance\FinanceController;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Spatie\Activitylog\Models\Activity;
use Tests\TestCase;

class FinanceTest extends TestCase
{
    use RefreshDatabase;

    private function financeUser(array $permissions): User
    {
        $user = User::factory()->create();
        $group = Group::create(['name' => 'Finance '.$user->id, 'slug' => 'finance-'.$user->id]);
        $group->defaultRole()->permissions()->sync(Permission::whereIn('slug', $permissions)->pluck('id'));
        $user->groups()->attach($group);

        return $user;
    }

    public function test_authorized_crud_and_validation(): void
    {
        $this->actingAs($this->financeUser(['finance.view', 'finance.create', 'finance.update', 'finance.delete']));
        $this->post('/finance', ['type' => 'income', 'date' => '2026-11-25', 'description' => 'Sale', 'amount' => '12.34'])->assertRedirect()->assertSessionHasNoErrors();
        $id = \DB::table('finance_entries')->value('id');
        $this->assertDatabaseHas('finance_entries', ['id' => $id, 'amount_cents' => 1234]);
        $this->put('/finance/'.$id, ['type' => 'expense', 'date' => '2026-11-26', 'description' => 'Cost', 'amount' => '1.20'])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertDatabaseHas('finance_entries', ['id' => $id, 'type' => 'expense', 'amount_cents' => 120]);
        $this->post('/finance', ['type' => 'wrong', 'date' => 'invalid', 'description' => '', 'amount' => '-3'])->assertSessionHasErrors(['type', 'date', 'description', 'amount']);
        $this->delete('/finance/'.$id)->assertRedirect();
        $this->assertDatabaseMissing('finance_entries', ['id' => $id]);
    }

    public function test_reports_filter_dates_and_return_real_exports(): void
    {
        $this->actingAs($this->financeUser(['finance.view', 'finance.create', 'finance.export']));
        foreach ([['2026-11-25', 'income', '12.34'], ['2026-11-26', 'expense', '2.00'], ['2026-10-01', 'income', '100.00']] as [$date, $type, $amount]) {
            $this->post('/finance', compact('date', 'type', 'amount') + ['description' => '=SUM(1,1)'])->assertRedirect();
        }
        foreach (['weekly', 'monthly', 'yearly'] as $period) {
            $expected = $period === 'yearly' ? 11234 : 1234;
            $this->get('/finance?period='.$period.'&date=2026-11-25')->assertOk()->assertInertia(fn ($page) => $page
                ->component('finance/Index')->where('summary.income', $expected)->where('summary.expense', 200));
        }
        $pdf = $this->get('/finance/export/pdf?period=monthly&date=2026-11-25')->assertOk();
        $this->assertStringStartsWith('%PDF-', $pdf->getContent());
        $xlsx = $this->get('/finance/export/xlsx?period=monthly&date=2026-11-25')->assertOk();
        $file = tempnam(sys_get_temp_dir(), 'finance');
        file_put_contents($file, $xlsx->streamedContent());
        $workbook = IOFactory::load($file);
        $sheet = $workbook->getSheetByName('Entries');
        $this->assertNotNull($sheet);
        $this->assertSame('=SUM(1,1)', $sheet->getCell('C2')->getValue());
        $this->assertSame('s', $sheet->getCell('C2')->getDataType());
        $summary = $workbook->getSheetByName('Summary');
        $this->assertNotNull($summary);
        $this->assertSame('monthly', $summary->getCell('B1')->getValue());
        $this->assertSame('2026-11-01', $summary->getCell('B2')->getValue());
        $this->assertSame('2026-11-30', $summary->getCell('B3')->getValue());
        $this->assertEquals(12.34, $summary->getCell('B4')->getValue());
        $this->assertEquals(2, $summary->getCell('B5')->getValue());
        $this->assertEquals(10.34, $summary->getCell('B6')->getValue());
        unlink($file);
    }

    public function test_search_filters_all_report_rows_without_changing_summary(): void
    {
        $this->actingAs($this->financeUser(['finance.view']));
        foreach (range(1, 7) as $number) {
            Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => $number === 1 ? 'Unique sale' : 'Other sale', 'amount_cents' => 100]);
        }
        $this->get('/finance?period=weekly&date=2026-11-25&per_page=5&search=unique')->assertOk()
            ->assertInertia(fn ($page) => $page->where('search', 'unique')->where('entries.total', 1)
                ->where('entries.data.0.description', 'Unique sale')->where('summary.income', 700));
    }

    public function test_report_is_not_cacheable_and_crud_preserves_valid_report_filters(): void
    {
        $this->actingAs($this->financeUser(['finance.view', 'finance.create', 'finance.update', 'finance.delete', 'finance.export']));
        $query = '?period=weekly&date=2026-11-25';
        foreach (['/finance'.$query, '/finance/export/pdf'.$query, '/finance/export/xlsx'.$query] as $url) {
            $response = $this->get($url)->assertOk();
            $this->assertStringContainsString('private', $response->headers->get('Cache-Control'));
            $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        }
        $entry = ['type' => 'income', 'date' => '2026-11-25', 'description' => 'Sale', 'amount' => '12.34'];
        $this->post('/finance'.$query, $entry)->assertRedirect('/finance'.$query);
        $id = Entry::firstOrFail()->id;
        $this->put('/finance/'.$id.$query, [...$entry, 'amount' => '5.00'])->assertRedirect('/finance'.$query);
        $this->delete('/finance/'.$id.$query)->assertRedirect('/finance'.$query);
        $this->post('/finance?period=bogus&date=2026-11-25', $entry)->assertSessionHasErrors('period');
        $this->assertDatabaseCount('finance_entries', 0);
    }

    public function test_finance_changes_are_attributable_in_activity_log(): void
    {
        $user = $this->financeUser(['finance.create', 'finance.update', 'finance.delete']);
        $this->actingAs($user);
        $entry = ['type' => 'income', 'date' => '2026-11-25', 'description' => 'Sale', 'amount' => '12.34'];
        $this->post('/finance', $entry)->assertRedirect();
        $id = Entry::firstOrFail()->id;
        $this->put('/finance/'.$id, [...$entry, 'amount' => '2.00'])->assertRedirect();
        $this->delete('/finance/'.$id)->assertRedirect();
        foreach (['created', 'updated', 'deleted'] as $event) {
            $this->assertDatabaseHas('activity_log', ['log_name' => 'finance', 'event' => $event, 'subject_id' => $id, 'subject_type' => Entry::class, 'causer_id' => $user->id, 'causer_type' => User::class]);
        }
    }

    public function test_excel_summary_handles_empty_and_negative_balance_periods(): void
    {
        $this->actingAs($this->financeUser(['finance.view', 'finance.export']));
        Entry::create(['type' => 'expense', 'date' => '2026-11-25', 'description' => 'Cost', 'amount_cents' => 250]);
        foreach ([['2026-11-25', 2.5, -2.5], ['2026-12-25', 0, 0]] as [$date, $expense, $balance]) {
            $response = $this->get('/finance/export/xlsx?period=monthly&date='.$date)->assertOk();
            $file = tempnam(sys_get_temp_dir(), 'finance');
            file_put_contents($file, $response->streamedContent());
            $sheet = IOFactory::load($file)->getSheetByName('Summary');
            $this->assertEquals(0, $sheet->getCell('B4')->getValue());
            $this->assertEquals($expense, $sheet->getCell('B5')->getValue());
            $this->assertEquals($balance, $sheet->getCell('B6')->getValue());
            unlink($file);
        }
    }

    public function test_export_enforces_limit_on_fetched_entries(): void
    {
        $this->actingAs($this->financeUser(['finance.view', 'finance.export']));
        $rows = array_fill(0, 10001, ['type' => 'income', 'date' => '2026-11-25', 'description' => 'Bulk', 'amount_cents' => 1]);
        foreach (array_chunk($rows, 200) as $chunk) {
            \DB::table('finance_entries')->insert($chunk);
        }
        $this->get('/finance/export/xlsx?period=monthly&date=2026-11-25')->assertStatus(422);
    }

    public function test_export_totals_match_rows_when_data_changes_during_report(): void
    {
        $this->actingAs($this->financeUser(['finance.view', 'finance.export']));
        Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => 'First', 'amount_cents' => 100]);
        $inserted = false;
        \DB::listen(function ($query) use (&$inserted) {
            if (! $inserted && str_contains(strtolower($query->sql), 'sum(amount_cents)')) {
                $inserted = true;
                \DB::table('finance_entries')->insert(['type' => 'income', 'date' => '2026-11-25', 'description' => 'Second', 'amount_cents' => 200]);
            }
        });
        $xlsx = $this->get('/finance/export/xlsx?period=monthly&date=2026-11-25')->assertOk();
        $file = tempnam(sys_get_temp_dir(), 'finance');
        file_put_contents($file, $xlsx->streamedContent());
        $book = IOFactory::load($file);
        $this->assertTrue($inserted);
        $this->assertEquals(3, $book->getSheetByName('Summary')->getCell('B4')->getValue());
        $this->assertSame('Second', $book->getSheetByName('Entries')->getCell('C3')->getValue());
        unlink($file);
    }

    public function test_updates_and_deletes_audit_the_current_database_state_not_a_stale_bound_model(): void
    {
        $this->actingAs($this->financeUser(['finance.update', 'finance.delete']));
        $entry = Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => 'Original', 'amount_cents' => 100]);
        $stale = Entry::findOrFail($entry->id);
        \DB::table('finance_entries')->where('id', $entry->id)->update(['description' => 'Concurrent update', 'amount_cents' => 200]);
        $request = Request::create('/finance/'.$entry->id, 'PUT', [
            'type' => 'income', 'date' => '2026-11-25', 'description' => 'Final', 'amount' => '3.00',
        ]);
        app(FinanceController::class)->update($request, $stale);
        $activity = Activity::where('subject_type', Entry::class)->where('subject_id', $entry->id)->where('event', 'updated')->latest('id')->firstOrFail();
        $this->assertSame('Concurrent update', $activity->properties['old']['description']);
        $this->assertEquals(200, $activity->properties['old']['amount_cents']);
        $this->assertSame('Final', $activity->properties['attributes']['description']);
        $stale = Entry::findOrFail($entry->id);
        \DB::table('finance_entries')->where('id', $entry->id)->update(['description' => 'Latest before delete']);
        app(FinanceController::class)->destroy(Request::create('/finance/'.$entry->id, 'DELETE'), $stale);
        $activity = Activity::where('subject_type', Entry::class)->where('subject_id', $entry->id)->where('event', 'deleted')->latest('id')->firstOrFail();
        $this->assertSame('Latest before delete', $activity->properties['old']['description']);
    }

    public function test_stale_writes_fail_if_entry_was_deleted_before_lock(): void
    {
        $this->actingAs($this->financeUser(['finance.update', 'finance.delete']));
        foreach (['update', 'destroy'] as $operation) {
            $entry = Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => 'Deleted', 'amount_cents' => 100]);
            $stale = Entry::findOrFail($entry->id);
            \DB::table('finance_entries')->where('id', $entry->id)->delete();
            $before = Activity::where('subject_type', Entry::class)->where('subject_id', $entry->id)->count();
            try {
                $controller = app(FinanceController::class);
                if ($operation === 'update') {
                    $controller->update(Request::create('/finance/'.$entry->id, 'PUT', [
                        'type' => 'income', 'date' => '2026-11-25', 'description' => 'Changed', 'amount' => '2.00',
                    ]), $stale);
                } else {
                    $controller->destroy(Request::create('/finance/'.$entry->id, 'DELETE'), $stale);
                }
                $this->fail('A missing entry must not be changed or logged.');
            } catch (ModelNotFoundException) {
                $this->assertSame($before, Activity::where('subject_type', Entry::class)->where('subject_id', $entry->id)->count());
            }
        }
    }

    public function test_finance_audit_details_require_finance_view_for_detail_list_and_export(): void
    {
        $entry = Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => 'Private finance description', 'amount_cents' => 12345]);
        $activity = Activity::where('subject_type', Entry::class)->where('subject_id', $entry->id)->firstOrFail();
        $viewer = $this->financeUser(['admin.access', 'audit.view', 'audit.export']);
        $this->actingAs($viewer)->get('/admin/activity-logs/'.$activity->id)->assertOk()
            ->assertJsonPath('new', [])->assertJsonMissing(['description' => 'Private finance description']);
        $this->assertStringNotContainsString('Private finance description', $this->get('/admin/activity-logs/export')->assertOk()->streamedContent());
        $this->get('/admin/activity-logs')->assertOk()->assertInertia(fn ($page) => $page->loadDeferredProps(fn ($page) => $page
            ->where('activities.data', fn ($records) => collect($records)->contains(fn ($record) => $record['id'] === $activity->id && empty($record['new'])))));
        $viewer->groups()->firstOrFail()->defaultRole()->permissions()->attach(Permission::where('slug', 'finance.view')->firstOrFail());
        $this->get('/admin/activity-logs/'.$activity->id)->assertOk()
            ->assertJsonPath('subject', 'finance')->assertJsonPath('new.description', 'Private finance description')->assertJsonPath('new.amount_cents', 12345);
        $this->assertStringContainsString('Private finance description', $this->get('/admin/activity-logs/export?category=finance')->assertOk()->streamedContent());
        $this->get('/admin/activity-logs?category=finance&subject=finance&subject_id='.$entry->id)->assertOk()
            ->assertInertia(fn ($page) => $page->loadDeferredProps(fn ($page) => $page->has('activities.data', 1)
                ->where('activities.data.0.new.description', 'Private finance description')));
    }

    public function test_finance_requires_explicit_permission(): void
    {
        $this->get('/finance')->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->get('/finance')->assertForbidden();
        $this->post('/finance', [])->assertForbidden();
        $this->get('/finance/export/pdf')->assertForbidden();
        Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => 'Protected', 'amount_cents' => 100]);
        $viewer = $this->financeUser(['finance.view']);
        $this->actingAs($viewer)->get('/finance')->assertOk();
        $this->post('/finance', [])->assertForbidden();
        $this->put('/finance/1', [])->assertForbidden();
        $this->delete('/finance/1')->assertForbidden();
        $this->get('/finance/export/xlsx')->assertForbidden();
    }
}
