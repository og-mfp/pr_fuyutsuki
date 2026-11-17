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
            <link rel="icon" href="{{ $setting('general.favicon') }}">
        @else
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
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
