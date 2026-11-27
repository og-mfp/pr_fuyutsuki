<?php

namespace App\Providers;

use App\Dashboard\WidgetRegistry;
use App\Models\User;
use Illuminate\Support\ServiceProvider;

class DemoDashboardServiceProvider extends ServiceProvider
{
    public function boot(WidgetRegistry $widgets): void
    {
        $widgets->register(
            'demo.overview',
            'Demo overview',
            'Example data showing how feature widgets work.',
            fn (User $user): bool => true,
            fn (User $user): array => ['completed' => 8, 'pending' => 3],
        );
    }
}
