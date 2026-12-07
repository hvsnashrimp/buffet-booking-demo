<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\BuffetPriceRateController;
use App\Http\Controllers\SalespersonController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', [BookingController::class, 'index'])->name('dashboard');
    Route::get('bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::post('bookings', [BookingController::class, 'store'])->name('bookings.store');
    Route::get('bookings/{booking}', [BookingController::class, 'show'])->name('bookings.show');
    Route::patch('bookings/{booking}/payment-details', [BookingController::class, 'updatePaymentDetails'])
        ->name('bookings.payment-details.update');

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
