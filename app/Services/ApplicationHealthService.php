<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

class ApplicationHealthService
{
    /** @return array<string, mixed> */
    public function snapshot(): array
    {
        $maintenance = $this->maintenanceStatus();

        try {
            DB::select('select 1');
            $database = 'available';
        } catch (Throwable) {
            $database = 'unavailable';
        }

        try {
            Cache::store()->get('health-check-read-only');
            $cache = 'available';
        } catch (Throwable) {
            $cache = 'unavailable';
        }

        return [
            'application' => match ($maintenance['active']) {
                true => 'maintenance', false => 'available', default => 'unknown'
            },
            'database' => $database,
            'cache' => $cache,
            'queue' => config('queue.default'),
            'maintenance' => $maintenance,
        ];
    }

    /** @return array{active: bool|null, driver: string, store: string, reason: string|null, activated_at: null, actor: null} */
    public function maintenanceStatus(): array
    {
        $payload = [];
        try {
            $mode = app()->maintenanceMode();
            $active = $mode->active();
            $payload = $active ? $mode->data() : [];
        } catch (Throwable) {
            $active = null;
        }

        return [
            'active' => $active,
            'driver' => config('app.maintenance.driver'),
            'store' => config('app.maintenance.store') ?: config('cache.default'),
            'reason' => is_string($payload['reason'] ?? null) ? $payload['reason'] : null,
            'activated_at' => null,
            'actor' => null,
        ];
    }
}
