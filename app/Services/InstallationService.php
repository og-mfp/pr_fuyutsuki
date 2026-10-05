<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;
use Spatie\Permission\Models\Role;
use Throwable;

class InstallationService
{
    private const REQUIRED_TABLES = [
        'users',
        'roles',
        'permissions',
        'model_has_roles',
        'role_has_permissions',
        'installation_metadata',
    ];

    public function isInstalled(): bool
    {
        return $this->databaseMarkerExists() && is_file($this->lockPath());
    }

    /**
     * @return list<array{label: string, ready: bool}>
     */
    public function checks(): array
    {
        $databaseReady = $this->databaseReady();
        $accessReady = $databaseReady && Role::query()
            ->where('name', 'admin')
            ->whereHas('permissions', fn ($query) => $query->where('name', 'manage access'))
            ->exists();
        $uninstalled = $databaseReady
            && ! User::query()->exists()
            && ! $this->databaseMarkerExists()
            && ! is_file($this->lockPath());

        return [
            ['label' => 'Application key', 'ready' => filled(config('app.key'))],
            ['label' => 'Application URL', 'ready' => filter_var(config('app.url'), FILTER_VALIDATE_URL) !== false],
            ['label' => 'Database connection and migrations', 'ready' => $databaseReady],
            ['label' => 'Administrator permissions', 'ready' => $accessReady],
            ['label' => 'Writable installation storage', 'ready' => is_writable(dirname($this->lockPath()))],
            ['label' => 'Installation state', 'ready' => $uninstalled],
        ];
    }

    /**
     * @param  array{name: string, email: string, password: string}  $attributes
     */
    public function install(array $attributes): ?User
    {
        return Cache::lock('first-time-setup', 10)->get(function () use ($attributes): ?User {
            if ($this->isInstalled() || User::query()->exists() || ! $this->ready()) {
                return null;
            }

            try {
                return DB::transaction(function () use ($attributes): User {
                    $user = User::query()->create($attributes);
                    $user->assignRole('admin');

                    DB::table('installation_metadata')->insert([
                        'id' => 1,
                        'installed_at' => now(),
                    ]);

                    $this->writeLockFile($user);

                    return $user;
                });
            } catch (Throwable $exception) {
                if (! $this->databaseMarkerExists()) {
                    @unlink($this->lockPath());
                }

                throw $exception;
            }
        });
    }

    private function ready(): bool
    {
        return ! in_array(false, array_column($this->checks(), 'ready'), true);
    }

    private function databaseReady(): bool
    {
        try {
            DB::connection()->getPdo();

            return collect(self::REQUIRED_TABLES)
                ->every(fn (string $table): bool => Schema::hasTable($table));
        } catch (Throwable) {
            return false;
        }
    }

    private function databaseMarkerExists(): bool
    {
        try {
            return Schema::hasTable('installation_metadata')
                && DB::table('installation_metadata')->exists();
        } catch (Throwable) {
            return false;
        }
    }

    private function lockPath(): string
    {
        return storage_path('app/private/installed.lock');
    }

    private function writeLockFile(User $user): void
    {
        $temporaryPath = $this->lockPath().'.tmp';
        $contents = json_encode([
            'installed_at' => now()->toIso8601String(),
            'superuser_id' => $user->getKey(),
        ], JSON_THROW_ON_ERROR);

        if (file_put_contents($temporaryPath, $contents, LOCK_EX) === false
            || ! rename($temporaryPath, $this->lockPath())) {
            @unlink($temporaryPath);

            throw new RuntimeException('Unable to create the installation lockfile.');
        }
    }
}
