<?php

use App\Models\Booking;
use App\Models\BuffetPriceRate;
use App\Models\Salesperson;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('authenticated users can update fixed buffet prices and see them as booking defaults', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from(route('buffet-prices.index'))
        ->put(route('buffet-prices.update', 'early_bird'), [
            'adult_price' => '120.00',
            'children_price' => '60.00',
        ])
        ->assertRedirect(route('buffet-prices.index'));

    expect(BuffetPriceRate::query()->where('category', 'early_bird')->firstOrFail()->adult_price)
        ->toBe('120.00');

    $this->get(route('bookings.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('priceRates.early_bird.adult_price', '120.00')
            ->where('priceRates.early_bird.children_price', '60.00'),
        );
});

test('changing a fixed rate does not change prices already saved on a booking', function () {
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $booking = Booking::create([
        'salesperson_id' => $salesperson->id,
        'customer_name' => 'Example Customer',
        'customer_category' => 'personal',
        'price_category' => 'early_bird',
        'phone' => '0123456789',
        'adult_count' => 1,
        'children_count' => 1,
        'infant_count' => 0,
        'adult_price' => '100.00',
        'children_price' => '50.00',
        'infant_price' => '0.00',
        'buffet_date' => '2026-12-20',
    ]);

    BuffetPriceRate::query()
        ->where('category', 'early_bird')
        ->firstOrFail()
        ->update(['adult_price' => '150.00', 'children_price' => '75.00']);

    expect($booking->refresh()->adult_price)->toBe('100.00')
        ->and($booking->children_price)->toBe('50.00');
});

test('only fixed price categories can be configured', function () {
    $this->actingAs(User::factory()->create())
        ->put(route('buffet-prices.update', 'entertainment'), [
            'adult_price' => '100.00',
            'children_price' => '50.00',
        ])
        ->assertNotFound();
});
