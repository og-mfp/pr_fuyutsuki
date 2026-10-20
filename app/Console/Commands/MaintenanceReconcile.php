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
            $explanation = $this->option('explanation');
            $operator = $this->option('operator');
            if (! is_string($explanation) || ($operator !== null && ! is_string($operator))) {
                throw new \InvalidArgumentException('Explanation and operator identifier must be text.');
            }
            $record = $service->reconcile($explanation, null, $operator);
            $this->info("Reconciliation #{$record->id} recorded. Native maintenance state was not changed.");

            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
    }
}
