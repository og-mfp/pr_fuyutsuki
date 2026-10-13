<?php

use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\ConfigurationController;
use App\Http\Controllers\Admin\GroupController;
use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\FirstTimeSetupController;
use App\Services\InstallationService;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn (InstallationService $installation) => $installation->isInstalled()
    ? Inertia::render('Welcome')
    : redirect()->route('setup.create'))->name('home');

Route::get('setup', [FirstTimeSetupController::class, 'create'])->name('setup.create');
Route::post('setup', [FirstTimeSetupController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('setup.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'Dashboard')->name('dashboard');

    Route::get('ui/{component?}', function (?string $component = null) {
        $components = array_map('basename', glob(resource_path('js/components/ui/*'), GLOB_ONLYDIR));
        sort($components);

        abort_if($component !== null && ! in_array($component, $components, true), 404);

        return Inertia::render($component === null ? 'ui/Index' : 'ui/Component', [
            'components' => $components,
            'component' => $component,
        ]);
    })->name('ui.index');

    Route::prefix('admin')->name('admin.')->middleware('can:access-admin')->group(function () {
        Route::inertia('/', 'admin/Index')->name('index');
        Route::get('configuration', [ConfigurationController::class, 'index'])->middleware('can:manage-system-settings')->name('configuration.index');
        Route::put('configuration/{category}', [ConfigurationController::class, 'update'])->middleware('can:manage-system-settings')->name('configuration.update');
        Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::post('users/{user}/password-reset', [UserController::class, 'sendPasswordReset'])
            ->middleware('throttle:6,1')->name('users.password-reset');
        Route::put('users/{user}/freeze', [UserController::class, 'freeze'])->name('users.freeze');
        Route::delete('users/{user}/freeze', [UserController::class, 'unfreeze'])->name('users.unfreeze');
        Route::resource('groups', GroupController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::put('groups/{group}/permissions', [GroupController::class, 'syncPermissions'])->name('groups.permissions');
        Route::get('permissions', [PermissionController::class, 'index'])->name('permissions.index');
        Route::get('activity-logs/export', [ActivityLogController::class, 'export'])->name('activity-logs.export');
        Route::get('activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');
        Route::get('activity-logs/{activity}', [ActivityLogController::class, 'show'])->name('activity-logs.show');
    });
});

require __DIR__.'/settings.php';
