<?php

namespace App\Dashboard;

use App\Models\User;
use Closure;
use InvalidArgumentException;

class WidgetRegistry
{
    /** @var array<string, array{label: string, description: string, authorize: Closure, data: ?Closure}> */
    private array $widgets = [];

    public function register(string $id, string $label, string $description, Closure $authorize, ?Closure $data = null): void
    {
        if (! preg_match('/^[a-z][a-z0-9._-]{0,99}$/', $id) || isset($this->widgets[$id])) {
            throw new InvalidArgumentException('Invalid or duplicate dashboard widget ID.');
        }

        $this->widgets[$id] = compact('label', 'description', 'authorize', 'data');
    }

    /** @return array<int, string> */
    public function authorizedIds(User $user): array
    {
        return array_keys(array_filter($this->widgets, fn ($widget) => ($widget['authorize'])($user)));
    }

    /** @return array<int, array{id: string, label: string, description: string, data: mixed}> */
    public function available(User $user, array $selected = []): array
    {
        $available = [];
        foreach ($this->widgets as $id => $widget) {
            if (($widget['authorize'])($user)) {
                $available[] = ['id' => $id, 'label' => $widget['label'], 'description' => $widget['description'], 'data' => in_array($id, $selected, true) && $widget['data'] ? ($widget['data'])($user) : null];
            }
        }

        return $available;
    }
}
