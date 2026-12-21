<?php

use App\Http\Controllers\Api\OrderController;
use Illuminate\Support\Facades\Route;

// Called by the website with an API key (Settings → API keys) as a Bearer token.
Route::middleware(['auth:sanctum', 'throttle:120,1'])->prefix('v1')->group(function () {
    Route::post('orders', [OrderController::class, 'store'])->name('api.orders.store');
});
