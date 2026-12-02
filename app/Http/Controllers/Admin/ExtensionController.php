<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\SettingsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ExtensionController extends Controller
{
    public function index(SettingsService $settings): Response
    {
        return Inertia::render('admin/Extensions', ['finance' => $settings->category('finance_extension')]);
    }

    public function update(Request $request, SettingsService $settings): RedirectResponse
    {
        $values = $request->validate([
            'enabled' => ['required', 'boolean'],
            'default_period' => ['required', Rule::in(['weekly', 'monthly', 'yearly'])],
            'number_format' => ['required', Rule::in(['1,234.56', '1.234,56', '1 234,56'])],
            'currency' => ['required', 'regex:/^[A-Z]{3}$/'],
        ]);
        $settings->update('finance_extension', $values, $request->user());

        return to_route('admin.extensions.index');
    }
}
