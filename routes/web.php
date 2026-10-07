<?php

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

    Route::prefix('admin')->name('admin.')->middleware('can:access-admin')->group(function () {
        Route::inertia('/', 'admin/Index')->name('index');
        Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::post('users/{user}/password-reset', [UserController::class, 'sendPasswordReset'])
            ->middleware('throttle:6,1')->name('users.password-reset');
        Route::put('users/{user}/freeze', [UserController::class, 'freeze'])->name('users.freeze');
        Route::delete('users/{user}/freeze', [UserController::class, 'unfreeze'])->name('users.unfreeze');
        Route::resource('groups', GroupController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::put('groups/{group}/permissions', [GroupController::class, 'syncPermissions'])->name('groups.permissions');
        Route::get('permissions', [PermissionController::class, 'index'])->name('permissions.index');
    });
});

require __DIR__.'/settings.php';
