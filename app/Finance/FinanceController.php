<?php

namespace App\Finance;

use Barryvdh\DomPDF\Facade\Pdf;
use App\Services\SettingsService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\Response;

class FinanceController
{
    /** @return array{query: Builder<Entry>, period: string, date: string, start: string, end: string, summary: array{income: int, expense: int}, number_format: string, currency: string} */
    private function report(Request $request): array
    {
        $settings = app(SettingsService::class)->category('finance_extension');
        $filters = $request->validate([
            'period' => ['sometimes', Rule::in(['weekly', 'monthly', 'yearly'])],
            'date' => ['sometimes', 'date_format:Y-m-d'],
        ]);
        $period = $filters['period'] ?? $settings['default_period'];
        $date = CarbonImmutable::parse($filters['date'] ?? now()->toDateString());
        $start = match ($period) {
            'weekly' => $date->startOfWeek(),
            'yearly' => $date->startOfYear(),
            default => $date->startOfMonth(),
        };
        $end = match ($period) {
            'weekly' => $date->endOfWeek(),
            'yearly' => $date->endOfYear(),
            default => $date->endOfMonth(),
        };
        $query = Entry::query()->whereBetween('date', [$start->toDateString(), $end->toDateString()]);
        $totals = (clone $query)->selectRaw('type, SUM(amount_cents) as total')->groupBy('type')->pluck('total', 'type');

        return ['query' => $query, 'period' => $period, 'date' => $date->toDateString(),
            'start' => $start->toDateString(), 'end' => $end->toDateString(),
            'summary' => ['income' => (int) ($totals['income'] ?? 0), 'expense' => (int) ($totals['expense'] ?? 0)],
            'number_format' => $settings['number_format'], 'currency' => $settings['currency']];
    }

    public function index(Request $request): Response
    {
        $report = $this->report($request);
        $filters = $request->validate(['search' => ['nullable', 'string', 'max:255'], 'per_page' => ['sometimes', 'integer', Rule::in([5, 10, 20, 25, 50, 100])]]);
        $search = $filters['search'] ?? '';
        $entries = $report['query']->when($search !== '', fn ($query) => $query->whereLike('description', '%'.$search.'%'))->orderByDesc('date')->orderByDesc('id')->paginate($filters['per_page'] ?? 25)->withQueryString();
        unset($report['query']);

        $response = Inertia::render('finance/Index', [...$report, 'entries' => $entries, 'search' => $search])->toResponse($request);
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }

    public function export(Request $request, string $format): Response
    {
        $report = $this->report($request);
        $entries = $report['query']->orderBy('date')->orderBy('id')->limit(10001)->get();
        abort_if($entries->count() > 10000, 422, 'Export is limited to 10,000 entries.');
        $report['summary'] = [
            'income' => (int) $entries->where('type', 'income')->sum('amount_cents'),
            'expense' => (int) $entries->where('type', 'expense')->sum('amount_cents'),
        ];
        if ($format === 'pdf') {
            $response = Pdf::loadView('finance.report', compact('report', 'entries'))->download('finance.pdf');
            $response->headers->set('Cache-Control', 'private, no-store');

            return $response;
        }
        $book = new Spreadsheet;
        $sheet = $book->getActiveSheet();
        $sheet->setTitle('Entries');
        $summary = $book->createSheet();
        $summary->setTitle('Summary');
        $summary->fromArray([
            ['Period', $report['period']],
            ['Start', $report['start']],
            ['End', $report['end']],
            ['Income', $report['summary']['income'] / 100],
            ['Expense', $report['summary']['expense'] / 100],
            ['Balance', ($report['summary']['income'] - $report['summary']['expense']) / 100],
        ]);
        $locale = match ($report['number_format']) {
            '1.234,56' => '407',
            '1 234,56' => '40C',
            default => '409',
        };
        $numberFormat = '[$-'.$locale.']#,##0.00 "'.$report['currency'].'"';
        $summary->getStyle('B4:B6')->getNumberFormat()->setFormatCode($numberFormat);
        $sheet->getStyle('D2:D'.max(2, $entries->count() + 1))->getNumberFormat()->setFormatCode($numberFormat);
        $sheet->fromArray(['Date', 'Type', 'Description', 'Amount'], null, 'A1');
        foreach ($entries as $index => $entry) {
            $row = $index + 2;
            $sheet->setCellValueExplicit('A'.$row, $entry->date, DataType::TYPE_STRING);
            $sheet->setCellValueExplicit('B'.$row, $entry->type, DataType::TYPE_STRING);
            $sheet->setCellValueExplicit('C'.$row, $entry->description, DataType::TYPE_STRING);
            $sheet->setCellValue('D'.$row, $entry->amount_cents / 100);
        }

        return response()->streamDownload(function () use ($book) {
            (new Xlsx($book))->save('php://output');
            $book->disconnectWorksheets();
        }, 'finance.xlsx', ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Cache-Control' => 'private, no-store']);
    }

    /** @return array{type: string, date: string, description: string, amount_cents: int} */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(['income', 'expense'])],
            'date' => ['required', 'date_format:Y-m-d'],
            'description' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'regex:/^(?:0|[1-9][0-9]{0,9})(?:\.[0-9]{1,2})?$/', 'numeric', 'gt:0'],
        ]);
        [$whole, $fraction] = array_pad(explode('.', $data['amount']), 2, '');
        $data['amount_cents'] = (int) $whole * 100 + (int) str_pad($fraction, 2, '0');
        unset($data['amount']);

        return $data;
    }

    /** @return array{period?: string, date?: string, search?: ?string, per_page?: int} */
    private function redirectFilters(Request $request): array
    {
        return Validator::make($request->query(), [
            'period' => ['sometimes', Rule::in(['weekly', 'monthly', 'yearly'])],
            'date' => ['sometimes', 'date_format:Y-m-d'],
            'search' => ['nullable', 'string', 'max:255'],
            'per_page' => ['sometimes', 'integer', Rule::in([5, 10, 20, 25, 50, 100])],
        ])->validate();
    }

    public function store(Request $request): RedirectResponse
    {
        $filters = $this->redirectFilters($request);
        $data = $this->validated($request);
        DB::transaction(fn () => Entry::create($data));

        return to_route('finance.index', $filters);
    }

    public function update(Request $request, Entry $entry): RedirectResponse
    {
        $filters = $this->redirectFilters($request);
        $data = $this->validated($request);
        DB::transaction(function () use ($entry, $data) {
            Entry::query()->whereKey($entry->getKey())->lockForUpdate()->firstOrFail()->update($data);
        });

        return to_route('finance.index', $filters);
    }

    public function destroy(Request $request, Entry $entry): RedirectResponse
    {
        $filters = $this->redirectFilters($request);
        DB::transaction(function () use ($entry) {
            Entry::query()->whereKey($entry->getKey())->lockForUpdate()->firstOrFail()->delete();
        });

        return to_route('finance.index', $filters);
    }
}
