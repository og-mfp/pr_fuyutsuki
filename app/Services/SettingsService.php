<?php

namespace App\Services;

use App\Models\AppSetting;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class SettingsService
{
    private ?bool $hasSettingsTable = null;

    public function __construct(private SettingsRegistry $registry) {}

    public function get(string $key): mixed
    {
        $definition = $this->registry->definition($key);
        if (! ($this->hasSettingsTable ??= Schema::hasTable('app_settings'))) {
            return $definition['default'];
        }

        $value = Cache::rememberForever('app-setting:'.$key, fn () => AppSetting::where('key', $key)->first()->value ?? $definition['default']);

        return $key === 'smtp.password' && $value !== '' ? Crypt::decryptString($value) : $value;
    }

    /** @return array<string, mixed> */
    public function category(string $category): array
    {
        $values = [];
        foreach ($this->registry->all() as $key => $definition) {
            if ($definition['category'] === $category) {
                $values[substr($key, strlen($category) + 1)] = $this->get($key);
            }
        }

        return $values;
    }

    /** @param array<string, mixed> $values */
    public function update(string $category, array $values, User $actor): void
    {
        $rules = [];
        foreach ($values as $name => $value) {
            $key = $category.'.'.$name;
            $definition = $this->registry->definition($key);
            if ($definition['category'] !== $category) {
                throw ValidationException::withMessages([$name => 'Invalid setting.']);
            }
            $rules[$name] = $definition['rules'];
        }
        $validated = Validator::make($values, $rules)->validate();
        DB::transaction(function () use ($category, $validated, $actor) {
            foreach ($validated as $name => $value) {
                $key = $category.'.'.$name;
                $definition = $this->registry->definition($key);
                $default = $definition['default'];
                $value ??= $default;
                $value = match ($definition['type']) {
                    'boolean' => (bool) $value,
                    'integer' => (int) $value,
                    default => $value,
                };
                $old = AppSetting::where('key', $key)->lockForUpdate()->first();
                $before = $old->value ?? $default;
                if ($key === 'smtp.password') {
                    $before = $before !== '' ? Crypt::decryptString($before) : '';
                }
                if ($before === $value) {
                    continue;
                }
                AppSetting::updateOrCreate(['key' => $key], ['value' => $key === 'smtp.password' && $value !== '' ? Crypt::encryptString($value) : $value, 'updated_by' => $actor->id]);
                activity('configuration')->causedBy($actor)->withProperties($key === 'smtp.password' ? ['key' => $key] : ['key' => $key, 'old' => $before, 'new' => $value])->log('setting changed');
            }
        });
        foreach (array_keys($validated) as $name) {
            Cache::forget('app-setting:'.$category.'.'.$name);
        }
    }

    public function initialize(): void
    {
        $this->hasSettingsTable = true;
        foreach ($this->registry->all() as $key => $definition) {
            AppSetting::firstOrCreate(['key' => $key], ['value' => $definition['default']]);
        }
    }
}
