<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\SettingsRegistry;
use App\Services\SettingsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ConfigurationController extends Controller
{
    public function index(SettingsRegistry $registry, SettingsService $settings): Response
    {
        Gate::authorize('manage-system-settings');
        $categories = [];
        foreach ($registry->all() as $definition) {
            $categories[$definition['category']] = true;
        }
        $values = [];
        foreach (array_keys($categories) as $category) {
            $values[$category] = $settings->category($category);
        }

        return Inertia::render('admin/Configuration', ['settings' => $values]);
    }

    public function update(Request $request, string $category, SettingsRegistry $registry, SettingsService $settings): RedirectResponse
    {
        Gate::authorize('manage-system-settings');
        $definitions = array_filter($registry->all(), fn ($definition) => $definition['category'] === $category);
        abort_if($definitions === [], 404);
        $allowed = array_map(fn ($key) => substr($key, strlen($category) + 1), array_keys($definitions));
        $unknown = array_diff(array_keys($request->except('_token', '_method', 'current_password')), $allowed);
        if ($unknown !== []) {
            throw ValidationException::withMessages([reset($unknown) => 'Unknown setting.']);
        }
        $request->validate([
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
            'favicon' => ['nullable', 'file', 'mimes:png,ico', 'max:512'],
        ]);
        $values = $request->only($allowed);
        foreach (['logo', 'favicon'] as $image) {
            if ($request->hasFile($image)) {
                $values[$image] = Storage::disk('public')->url($request->file($image)->store('branding', 'public'));
            } elseif (isset($values[$image]) && is_string($values[$image])) {
                unset($values[$image]);
            }
        }
        if ($values === []) {
            throw ValidationException::withMessages(['settings' => 'Select a setting to update.']);
        }
        if (collect(array_keys($values))->contains(fn ($key) => $registry->definition($category.'.'.$key)['sensitive'])) {
            $request->validate(['current_password' => ['required', 'current_password']]);
        }
        $settings->update($category, $values, $request->user());

        return back();
    }
}
