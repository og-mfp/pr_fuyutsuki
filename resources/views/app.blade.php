<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-default-theme="{{ app(\App\Services\SettingsService::class)->get('general.admin_theme') }}" @class(['dark' => ($appearance ?? app(\App\Services\SettingsService::class)->get('general.admin_theme')) == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="{{ app(\App\Services\SettingsService::class)->get('general.description') }}">

        @if (app(\App\Services\SettingsService::class)->get('general.favicon'))
            <link rel="icon" href="{{ app(\App\Services\SettingsService::class)->get('general.favicon') }}">
        @else
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        @endif

        @fonts

        @vite(['resources/css/app.css', 'resources/js/app.ts'])
        <x-inertia::head>
            <title>{{ app(\App\Services\SettingsService::class)->get('general.display_name') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
