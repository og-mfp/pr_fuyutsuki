<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Finance report</title>
<style>body { font-family: DejaVu Sans, sans-serif; font-size: 11px; } table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #999; padding: 5px; text-align: left; }</style></head>
<body><h1>Finance report</h1><p>{{ $report['start'] }} to {{ $report['end'] }} ({{ $report['period'] }})</p>
@php
    $decimal = $report['number_format'] === '1,234.56' ? '.' : ',';
    $thousands = match ($report['number_format']) { '1.234,56' => '.', '1 234,56' => ' ', default => ',' };
    $amount = fn ($cents) => number_format($cents / 100, 2, $decimal, $thousands).' '.$report['currency'];
@endphp
<p>Income: {{ $amount($report['summary']['income']) }} | Expenses: {{ $amount($report['summary']['expense']) }}</p>
<table><thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Amount</th></tr></thead><tbody>
@foreach ($entries as $entry)<tr><td>{{ $entry->date }}</td><td>{{ $entry->type }}</td><td>{{ $entry->description }}</td><td>{{ $amount($entry->amount_cents) }}</td></tr>@endforeach
</tbody></table></body></html>
