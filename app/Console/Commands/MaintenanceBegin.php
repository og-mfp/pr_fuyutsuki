<?php

namespace App\Console\Commands;

use App\Models\MaintenanceWindow;
use App\Services\MaintenanceManagementService;
use Illuminate\Console\Command;

class MaintenanceBegin extends Command
{
    protected $signature = 'maintenance:begin {--window= : Scheduled maintenance window ID} {--emergency : Create emergency operation} {--reason= : Required internal reason} {--override : Confirm early or late planned execution} {--operator= : Operator identifier}';

    protected $description = 'Activate Laravel maintenance mode for a registered operation';

    public function handle(MaintenanceManagementService $service): int
    {
        try {
            $emergency = (bool) $this->option('emergency');
            $window = $this->option('window') ? MaintenanceWindow::findOrFail($this->option('window')) : null;
            if ((! $window && ! $emergency) || ($window && $emergency)) {
                throw new \InvalidArgumentException('Supply --window or --emergency.');
            }
            if ($window && ($window->scheduled_start_at->isFuture() || $window->scheduled_end_at->isPast()) && ! $this->option('override')) {
                throw new \InvalidArgumentException('Outside scheduled window; pass --override to confirm.');
            }
            $service->begin($window, (string) $this->option('reason') ?: (string) ($window?->reason ?? ''), $emergency, $this->option('operator'), (bool) $this->option('override'));
            $this->info('Maintenance mode activated.');

            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
    }
}
