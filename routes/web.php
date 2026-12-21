<?php

use App\Http\Controllers\ActivityController;
use App\Http\Controllers\CompanyController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DealController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\Settings\ApiTokenController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('contacts', ContactController::class)->except(['create', 'edit']);
    Route::resource('companies', CompanyController::class)->except(['create', 'edit']);
    Route::resource('deals', DealController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('orders', OrderController::class)->except(['destroy']);

    Route::get('tasks', [ActivityController::class, 'index'])->name('tasks.index');
    Route::resource('activities', ActivityController::class)->only(['store', 'update', 'destroy']);

    Route::get('settings/api-keys', [ApiTokenController::class, 'index'])->name('api-keys.index');
    Route::post('settings/api-keys', [ApiTokenController::class, 'store'])->name('api-keys.store');
    Route::delete('settings/api-keys/{token}', [ApiTokenController::class, 'destroy'])->name('api-keys.destroy');
});

require __DIR__.'/settings.php';
