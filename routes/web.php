<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\BuffetPriceRateController;
use App\Http\Controllers\SalespersonController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/bookings')->name('home'); // Redirect the root URL to the bookings page


Route::middleware('auth')->group(function () {
    Route::get('dashboard', [BookingController::class, 'index'])->name('dashboard');
    Route::get('bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::get('booking-history', [BookingController::class, 'history'])
        ->name('booking-history.index');
    Route::post('bookings', [BookingController::class, 'store'])->name('bookings.store');
    Route::patch('bookings/{booking}', [BookingController::class, 'update'])
        ->name('bookings.update');
    Route::delete('bookings/{booking}', [BookingController::class, 'destroy'])
        ->name('bookings.destroy');

    Route::get('salespeople', [SalespersonController::class, 'index'])->name('salespeople.index');
    Route::post('salespeople', [SalespersonController::class, 'store'])->name('salespeople.store');
    Route::patch('salespeople/{salesperson}', [SalespersonController::class, 'update'])
        ->name('salespeople.update');

    Route::get('buffet-prices', [BuffetPriceRateController::class, 'index'])
        ->name('buffet-prices.index');
    Route::put('buffet-prices/{category}', [BuffetPriceRateController::class, 'update'])
        ->name('buffet-prices.update');
});

require __DIR__.'/settings.php';
