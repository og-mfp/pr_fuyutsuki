<?php

namespace App\Console\Commands;

use App\Services\MaintenanceManagementService;
use Illuminate\Console\Command;

class MaintenanceEnd extends Command
{
    protected $signature = 'maintenance:end {--summary= : Required completion summary} {--operator= : Operator identifier}';

    protected $description = 'Restore normal application availability';

    public function handle(MaintenanceManagementService $service): int
    {
        try {
            $summary = $this->option('summary');
            $operator = $this->option('operator');
            $service->end($summary, $operator);
            $this->info('Maintenance ended.');

            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
    }
}
