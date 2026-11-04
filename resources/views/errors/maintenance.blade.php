<!doctype html>
@php
    $heading = $heading ?? 'We will be back soon';
    $description = $description ?? 'The application is temporarily unavailable while maintenance is in progress.';
    $scheduled_window = $scheduled_window ?? '';
    $support_contact = $support_contact ?? '';
    $brand = $brand ?? config('app.name');
@endphp
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>{{ $heading }}</title>
    <style>
        body {
            margin: 0;
            background: #f8fafc;
            color: #172033;
            font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif;
        }
        main {
            box-sizing: border-box;
            max-width: 42rem;
            margin: 12vh auto;
            padding: 2.5rem;
            background: #fff;
            border: 1px solid #e2e8f0;
            border-radius: 1rem;
        }
        svg {
            display: block;
            width: 2.5rem;
            height: 2.5rem;
            margin: 0 auto 1rem;
            color: #64748b;
        }
        h1 { margin: 0 0 1rem; font-size: 2rem; line-height: 1.2; }
        p { margin: 1rem 0; color: #475569; }
        .label { font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; color: #64748b; }
        @media (max-width: 48rem) {
            main { margin: 1rem; padding: 1.5rem; }
        }
    </style>
</head>
<body>
<main>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4m0 4h.01" />
    </svg>
    <p class="label">{{ $brand }}</p>
    <h1>{{ $heading }}</h1>
    <p>{{ $description }}</p>
    @if ($scheduled_window)<p>Estimated completion: {{ $scheduled_window }}</p>@endif
    @if ($support_contact)<p>Support: {{ $support_contact }}</p>@endif
</main>
</body>
</html>
