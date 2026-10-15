<?php

namespace App\Services;

use Illuminate\Validation\Rule;
use InvalidArgumentException;

class SettingsRegistry
{
    /** @var array<string, array{category: string, type: string, default: mixed, rules: array<int, mixed>, sensitive: bool}> */
    private array $definitions = [];

    public function __construct()
    {
        foreach ([
            'general' => [
                'display_name' => ['string', config('app.name'), ['required', 'string', 'max:100']],
                'description' => ['string', '', ['nullable', 'string', 'max:500']],
                'logo' => ['string', '', ['nullable', 'string', 'max:2048']],
                'favicon' => ['string', '', ['nullable', 'string', 'max:2048']],
                'support_contact' => ['string', '', ['nullable', 'string', 'max:255']],
                'default_landing_page' => ['string', 'welcome', ['required', Rule::in(['welcome', 'dashboard'])]],
                'admin_theme' => ['string', 'system', ['required', Rule::in(['light', 'dark', 'system'])]],
            ],
            'authentication' => [
                'registration_mode' => ['string', 'public', ['required', Rule::in(['public', 'disabled'])]],
            ],
            'users' => [
                'default_role' => ['string', 'std-user', ['required', 'string', Rule::exists('groups', 'slug')->where(fn ($query) => $query->whereNotIn('slug', ['super-admin', 'admin'])->whereNotIn('id', fn ($groups) => $groups->select('group_id')->from('group_permission')))]],
            ],
        ] as $category => $settings) {
            foreach ($settings as $key => [$type, $default, $rules]) {
                $this->register($category.'.'.$key, $category, $type, $default, $rules, in_array($category, ['authentication', 'users', 'security'], true));
            }
        }
    }

    /** @param array<int, mixed> $rules */
    public function register(string $key, string $category, string $type, mixed $default, array $rules, bool $sensitive = false): void
    {
        if (isset($this->definitions[$key]) || ! preg_match('/^[a-z][a-z0-9_.]*$/', $key) || ! in_array($type, ['string', 'integer', 'boolean'], true)) {
            throw new InvalidArgumentException('Invalid or duplicate setting definition.');
        }
        $this->definitions[$key] = compact('category', 'type', 'default', 'rules', 'sensitive');
    }

    /** @return array{category: string, type: string, default: mixed, rules: array<int, mixed>, sensitive: bool} */
    public function definition(string $key): array
    {
        return $this->definitions[$key] ?? throw new InvalidArgumentException("Unknown setting: {$key}");
    }

    /** @return array<string, array{category: string, type: string, default: mixed, rules: array<int, mixed>, sensitive: bool}> */
    public function all(): array
    {
        return $this->definitions;
    }
}
