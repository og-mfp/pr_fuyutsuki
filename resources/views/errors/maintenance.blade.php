@include('errors.minimal', [
    'status' => 503,
    'heading' => $heading ?? 'We will be back soon',
    'description' => $description ?? 'The application is temporarily unavailable while maintenance is in progress.',
    'brand' => $brand ?? config('app.name'),
])
