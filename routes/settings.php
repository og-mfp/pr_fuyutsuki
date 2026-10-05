<?php

use App\Http\Controllers\Settings\AccessController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/security', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');

    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('settings/appearance', 'settings/Appearance')->name('appearance.edit');
    Route::controller(AccessController::class)
        ->middleware('permission:manage access')
        ->prefix('settings/access')
        ->name('access.')
        ->group(function () {
            Route::get('/', 'show')->name('show');
            Route::post('users', 'storeUser')->name('users.store');
            Route::put('users/{user}', 'updateUser')->name('users.update');
            Route::delete('users/{user}', 'destroyUser')->name('users.destroy');
            Route::post('groups', 'storeGroup')->name('groups.store');
            Route::put('groups/{group}', 'updateGroup')->name('groups.update');
            Route::delete('groups/{group}', 'destroyGroup')->name('groups.destroy');
            Route::post('permissions', 'storePermission')->name('permissions.store');
            Route::put('permissions/{permission}', 'updatePermission')->name('permissions.update');
            Route::delete('permissions/{permission}', 'destroyPermission')->name('permissions.destroy');
        });
});

Route::get('.well-known/passkey-endpoints', function () {
    return response()->json([
        'enroll' => route('security.edit'),
        'manage' => route('security.edit'),
    ]);
})->name('well-known.passkeys');
