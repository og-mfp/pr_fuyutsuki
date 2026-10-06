<?php

use App\Http\Controllers\FirstTimeSetupController;
use App\Http\Controllers\Settings\AccessController;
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
    Route::inertia('dashboard', 'Dashboard')
        ->middleware('permission:view dashboard')
        ->name('dashboard');

    Route::get('super/rbac/users', [AccessController::class, 'users'])
        ->middleware('permission:manage access')
        ->name('super.rbac.users');
});

require __DIR__.'/settings.php';
