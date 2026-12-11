<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>{{ $heading ?? 'Something Wrong' }}</title>
    <script>
        try {
            const appearance = localStorage.getItem('appearance');
            if (appearance === 'dark' || (appearance !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
            }
        } catch {}
    </script>
    <style>
        .dark { --background: hsl(0 0% 3.9%); --foreground: hsl(0 0% 98%); --card: hsl(0 0% 3.9%); --muted: hsl(0 0% 16.08%); --muted-foreground: hsl(0 0% 63.9%); --border: hsl(0 0% 14.9%); color-scheme: dark; }
    </style>
    <style>{!! file_get_contents(resource_path('css/error-page.css')) !!}</style>
</head>
<body style="margin: 0">
    <main class="error-page">
        <section class="error-card" aria-labelledby="error-title">
            <div class="error-label">
                <span class="error-icon" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4m0 4h.01"></path></svg>
                </span>
                <span>{{ $brand ?? 'Request error' }}</span>
            </div>
            @isset($status)<p class="error-status">ERROR {{ $status }}</p>@endisset
            <h1 class="error-title" id="error-title">{{ $heading ?? 'Something Wrong' }}</h1>
            <p class="error-description">{{ $description ?? 'The request could not be completed. Please try again later.' }}</p>
            @if (!empty($scheduled_window))<p class="error-detail">Estimated completion: {{ $scheduled_window }}</p>@endif
            @if (!empty($support_contact))<p class="error-detail">Support: {{ $support_contact }}</p>@endif
            <p class="error-notice">Please notify your administrator if the problem persists.</p>
        </section>
    </main>
</body>
</html>
