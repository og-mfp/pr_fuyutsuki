<?php

namespace App\Console\Commands;

use App\Services\MaintenanceManagementService;
use Illuminate\Console\Command;

class MaintenanceReconcile extends Command
{
    protected $signature = 'maintenance:reconcile {--explanation= : Required explanation for accepting observed state} {--operator= : Operator identifier}';

    protected $description = 'Record an explanation for inconsistent native maintenance state without changing availability';

    public function handle(MaintenanceManagementService $service): int
    {
        try {
            $record = $service->reconcile((string) $this->option('explanation'), null, $this->option('operator'));
            $this->info("Reconciliation #{$record->id} recorded. Native maintenance state was not changed.");

            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
    }
}
