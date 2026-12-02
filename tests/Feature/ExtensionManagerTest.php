<?php

namespace Tests\Feature;

use App\Finance\Entry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Tests\TestCase;

class ExtensionManagerTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_manage_finance_and_disabling_it_blocks_routes_without_deleting_entries(): void
    {
        $owner = $this->installationOwner();
        $entry = Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => 'Sale', 'amount_cents' => 100]);
        $this->actingAs($owner)->get('/admin/extensions')->assertOk();
        $settings = ['number_format' => '1.234,56', 'currency' => 'EUR'];
        $this->put('/admin/extensions/finance', ['enabled' => false, 'default_period' => 'yearly', ...$settings])->assertRedirect()->assertSessionHasNoErrors();
        $this->get('/finance')->assertNotFound();
        $this->post('/finance', [])->assertNotFound();
        $this->get('/finance/export/pdf')->assertNotFound();
        $this->assertDatabaseHas('finance_entries', ['id' => $entry->id]);
        $this->put('/admin/extensions/finance', ['enabled' => true, 'default_period' => 'yearly', ...$settings])->assertRedirect()->assertSessionHasNoErrors();
        $this->get('/finance')->assertOk()->assertInertia(fn ($page) => $page->where('period', 'yearly')->where('number_format', '1.234,56')->where('currency', 'EUR'));
        $this->put('/admin/extensions/finance', ['enabled' => true, 'default_period' => 'invalid', ...$settings])->assertSessionHasErrors('default_period');
        $this->put('/admin/extensions/finance', ['enabled' => true, 'default_period' => 'yearly', 'number_format' => 'invalid', 'currency' => 'usd'])->assertSessionHasErrors(['number_format', 'currency']);
    }

    public function test_non_owner_cannot_manage_extensions(): void
    {
        $this->actingAs($this->privilegedUser())->get('/admin/extensions')->assertForbidden();
        $this->put('/admin/extensions/finance', ['enabled' => false, 'default_period' => 'monthly'])->assertForbidden();
        $this->actingAs(User::factory()->create())->get('/admin/extensions')->assertForbidden();
    }

    public function test_finance_export_uses_configured_currency_and_keeps_excel_amounts_numeric(): void
    {
        $this->actingAs($this->installationOwner());
        $this->put('/admin/extensions/finance', ['enabled' => true, 'default_period' => 'monthly', 'number_format' => '1.234,56', 'currency' => 'EUR'])->assertSessionHasNoErrors();
        Entry::create(['type' => 'income', 'date' => '2026-11-25', 'description' => 'Sale', 'amount_cents' => 123456]);
        $report = ['start' => '2026-11-01', 'end' => '2026-11-30', 'period' => 'monthly', 'summary' => ['income' => 123456, 'expense' => 0], 'number_format' => '1.234,56', 'currency' => 'EUR'];
        $html = view('finance.report', ['report' => $report, 'entries' => Entry::all()])->render();
        $this->assertStringContainsString('1.234,56 EUR', $html);
        $xlsx = $this->get('/finance/export/xlsx?date=2026-11-25')->assertOk();
        $file = tempnam(sys_get_temp_dir(), 'finance');
        file_put_contents($file, $xlsx->streamedContent());
        $book = IOFactory::load($file);
        $cell = $book->getSheetByName('Entries')->getCell('D2');
        $this->assertSame('n', $cell->getDataType());
        $this->assertEquals(1234.56, $cell->getValue());
        $this->assertSame('[$-407]#,##0.00 "EUR"', $cell->getStyle()->getNumberFormat()->getFormatCode());
        unlink($file);
    }
}
