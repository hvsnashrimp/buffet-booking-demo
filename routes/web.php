<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\SalespersonController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/bookings')->name('home');

Route::middleware('auth')->group(function () {
    Route::resource('bookings', BookingController::class)->except('destroy');
    Route::post('salespeople', [SalespersonController::class, 'store'])->name('salespeople.store');
    Route::delete('salespeople/{salesperson}', [SalespersonController::class, 'destroy'])
        ->name('salespeople.destroy');
    Route::redirect('dashboard', '/bookings')->name('dashboard');
});

require __DIR__.'/settings.php';
