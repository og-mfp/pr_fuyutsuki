@php
    $setting = function ($key) {
        try {
            return request()->attributes->get('setup_database_unavailable')
                ? app(\App\Services\SettingsRegistry::class)->definition($key)['default']
                : app(\App\Services\SettingsService::class)->get($key);
        } catch (\Throwable) {
            return app(\App\Services\SettingsRegistry::class)->definition($key)['default'];
        }
    };
    $words = preg_split('/\s+/u', trim($setting('general.display_name')), -1, PREG_SPLIT_NO_EMPTY) ?: [];
    $initials = mb_strtoupper(mb_substr($words[0] ?? 'F', 0, 1).(count($words) > 1 ? mb_substr(end($words), 0, 1) : ''));
    $iconText = htmlspecialchars($initials, ENT_QUOTES | ENT_XML1, 'UTF-8');
    $icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#18181b"/><text x="20" y="21" text-anchor="middle" dominant-baseline="central" fill="white" font-family="sans-serif" font-weight="700" font-size="'.(mb_strlen($initials) > 1 ? 21 : 28).'">'.$iconText.'</text></svg>';
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-default-theme="{{ $setting('general.admin_theme') }}" @class(['dark' => ($appearance ?? $setting('general.admin_theme')) == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="{{ $setting('general.description') }}">
        <script>
            try {
                const stored = localStorage.getItem('appearance');
                const fallback = document.documentElement.dataset.defaultTheme;
                const appearance = ['light', 'dark', 'system'].includes(stored)
                    ? stored
                    : ['light', 'dark', 'system'].includes(fallback)
                      ? fallback
                      : 'system';
                const dark = appearance === 'dark' || (appearance === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
                document.documentElement.classList.toggle('dark', dark);
                document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
            } catch {}
        </script>

        @if ($setting('general.favicon'))
            <link id="app-favicon" rel="icon" href="{{ $setting('general.favicon') }}">
        @else
        <link id="app-favicon" rel="icon" href="data:image/svg+xml;base64,{{ base64_encode($icon) }}" type="image/svg+xml">
        @endif

        @fonts

        @vite(['resources/css/app.css', 'resources/js/app.ts'])
        <x-inertia::head>
            <title>{{ $setting('general.display_name') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
