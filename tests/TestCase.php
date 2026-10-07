<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    protected function isolateInstallationStorage(): void
    {
        $path = storage_path('framework/testing');
        $this->app->useStoragePath($path);
        if (! is_dir($path.'/app/private')) {
            mkdir($path.'/app/private', 0777, true);
        }
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
