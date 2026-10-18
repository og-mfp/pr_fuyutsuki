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
                'mfa_enabled' => ['boolean', true, ['required', 'boolean']],
                'mfa_requirement' => ['string', 'optional', ['required', Rule::in(['optional', 'required'])]],
                'password_policy' => ['string', app()->isProduction() ? 'strong' : 'standard', ['required', Rule::in(['standard', 'strong'])]],
                'password_min_length' => ['integer', app()->isProduction() ? 12 : 8, ['required', 'integer', 'between:'.(app()->isProduction() ? 12 : 8).',128']],
                'password_reset_expiration_minutes' => ['integer', 60, ['required', 'integer', 'between:1,1440']],
                'login_max_attempts' => ['integer', 5, ['required', 'integer', 'between:1,100']],
                'account_lockout_minutes' => ['integer', 1, ['required', 'integer', 'between:1,1440']],
                'email_confirmation_required' => ['boolean', false, ['required', 'boolean']],
                'reauthentication_minutes' => ['integer', 0, ['required', 'integer', 'between:0,120']],
                'authentication_lockdown' => ['boolean', false, ['required', 'boolean']],
                'lockdown_reason' => ['string', '', ['nullable', 'string', 'max:500']],
            ],
            'users' => [
                'default_role' => ['string', 'std-user', ['required', 'string', Rule::exists('groups', 'slug')->where(fn ($query) => $query->whereNotIn('slug', ['super-admin', 'admin'])->whereNotIn('id', fn ($groups) => $groups->select('group_id')->from('group_permission')))]],
            ],
            'localization' => [
                'language' => ['string', 'en', ['required', Rule::in(['en', 'id'])]],
                'timezone' => ['string', 'UTC', ['required', 'timezone']],
                'date_format' => ['string', 'Y-m-d', ['required', Rule::in(['Y-m-d', 'd/m/Y', 'm/d/Y'])]],
                'time_format' => ['string', 'H:i', ['required', Rule::in(['H:i', 'h:i A'])]],
                'number_format' => ['string', '1,234.56', ['required', Rule::in(['1,234.56', '1.234,56', '1 234,56'])]],
                'currency' => ['string', 'USD', ['required', 'string', 'size:3', 'alpha', 'uppercase']],
                'currency_display' => ['string', 'symbol', ['required', Rule::in(['symbol', 'code'])]],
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
