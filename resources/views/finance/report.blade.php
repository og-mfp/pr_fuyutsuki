<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Finance report</title>
<style>body { font-family: DejaVu Sans, sans-serif; font-size: 11px; } table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #999; padding: 5px; text-align: left; }</style></head>
<body><h1>Finance report</h1><p>{{ $report['start'] }} to {{ $report['end'] }} ({{ $report['period'] }})</p>
<p>Income: {{ number_format($report['summary']['income'] / 100, 2) }} | Expenses: {{ number_format($report['summary']['expense'] / 100, 2) }}</p>
<table><thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Amount</th></tr></thead><tbody>
@foreach ($entries as $entry)<tr><td>{{ $entry->date }}</td><td>{{ $entry->type }}</td><td>{{ $entry->description }}</td><td>{{ number_format($entry->amount_cents / 100, 2) }}</td></tr>@endforeach
</tbody></table></body></html>
