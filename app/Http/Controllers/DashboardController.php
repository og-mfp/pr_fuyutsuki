<?php

namespace App\Http\Controllers;

use App\Dashboard\WidgetRegistry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request, WidgetRegistry $registry): Response
    {
        $layout = null;
        $selected = function () use ($request, $registry, &$layout) {
            if ($layout === null) {
                $authorized = $registry->authorizedIds($request->user());
                $saved = DB::table('dashboard_layouts')->where('user_id', $request->user()->id)->value('widgets');
                $stored = $saved === null ? ['account', 'administration'] : json_decode($saved, true, 512, JSON_THROW_ON_ERROR);
                $layout = array_values(array_intersect($stored, $authorized));
            }

            return $layout;
        };

        return Inertia::render('Dashboard', [
            'widgets' => fn () => $registry->available($request->user(), $selected()),
            'layout' => $selected,
            'sizes' => function () use ($request, $registry) {
                $saved = DB::table('dashboard_layouts')->where('user_id', $request->user()->id)->value('sizes');
                $sizes = $saved === null ? [] : json_decode($saved, true, 512, JSON_THROW_ON_ERROR);

                return (object) array_intersect_key($sizes, array_flip($registry->authorizedIds($request->user())));
            },
        ]);
    }

    public function update(Request $request, WidgetRegistry $registry): RedirectResponse
    {
        $authorized = $registry->authorizedIds($request->user());
        $validated = $request->validate([
            'user_id' => ['missing'],
            'widgets' => ['present', 'array', 'list', 'max:100'],
            'widgets.*' => ['required', 'string', 'distinct:strict', Rule::in($authorized)],
            'sizes' => ['sometimes', 'array', 'max:100'],
            'sizes.*' => ['required', Rule::in(['3x4', '6x2'])],
        ]);
        if (isset($validated['sizes']) && array_diff(array_keys($validated['sizes']), $validated['widgets'])) {
            throw ValidationException::withMessages(['sizes' => 'Sizes must belong to selected widgets.']);
        }
        $row = DB::table('dashboard_layouts')->where('user_id', $request->user()->id)->first();
        $old = $row?->widgets;
        $saved = $old === null ? [] : json_decode($old, true, 512, JSON_THROW_ON_ERROR);
        $new = $validated['widgets'];
        // Retain unavailable IDs in their prior slots while replacing visible slots in submitted order.
        $layout = [];
        foreach ($saved as $id) {
            if (! in_array($id, $authorized, true)) {
                $layout[] = $id;
            } elseif ($new !== []) {
                $layout[] = array_shift($new);
            }
        }
        $layout = array_merge($layout, $new);
        $sizes = $row?->sizes === null ? [] : json_decode($row->sizes, true, 512, JSON_THROW_ON_ERROR);
        if (isset($validated['sizes'])) {
            $sizes = array_diff_key($sizes, array_flip($authorized)) + $validated['sizes'];
        }
        DB::table('dashboard_layouts')->updateOrInsert(
            ['user_id' => $request->user()->id],
            ['widgets' => json_encode($layout, JSON_THROW_ON_ERROR), 'sizes' => json_encode((object) $sizes, JSON_THROW_ON_ERROR), 'updated_at' => now(), 'created_at' => now()],
        );

        return to_route('dashboard');
    }
}
