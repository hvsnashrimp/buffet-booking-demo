<?php

use App\Models\Booking;
use App\Models\Salesperson;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('authenticated users can create a booking with salesperson-selected price category', function () {
    $this->travelTo(now()->startOfDay());
    $entryDate = now()->toDateString();
    $buffetDate = now()->addDay()->toDateString();
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'payment_status' => 'unpaid',
            'deposit_status' => 'unpaid',
            'balance_status' => 'unpaid',
            'deposit_amount_received' => '0.00',
            'balance_amount_received' => '0.00',
            'customer_name' => 'Example Customer',
            'customer_category' => 'government',
            'price_category' => 'early_bird',
            'phone' => '+60 12-345 6789',
            'adult_count' => 2,
            'children_count' => 1,
            'infant_count' => 1,
            'adult_price' => '100.50',
            'children_price' => '50.25',
            'infant_price' => '0.00',
            'buffet_date' => $buffetDate,
        ])
        ->assertRedirect(route('bookings.index'));

    $booking = Booking::query()->sole();

    expect($booking->buffet_date->toDateString())->toBe($buffetDate)
        ->and($booking->salesperson_id)->toBe($salesperson->id)
        ->and($booking->customer_category)->toBe('government')
        ->and($booking->price_category)->toBe('early_bird')
        ->and($booking->phone)->toBe('+60 12-345 6789')
        ->and($booking->adult_count)->toBe(2)
        ->and($booking->children_count)->toBe(1)
        ->and($booking->infant_count)->toBe(1)
        ->and($booking->adult_price)->toBe('100.50')
        ->and($booking->children_price)->toBe('50.25')
        ->and($booking->infant_price)->toBe('0.00')
        ->and($booking->created_at?->toDateString())->toBe($entryDate);

    $this->get(route('bookings.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('totalAmount', '251.25')
            ->where('pricedBookingCount', 1)
            ->where('bookings.0.total_amount', '251.25'),
        );
});

test('booking creation rejects invalid categories and inactive salespeople', function () {
    $user = User::factory()->create();
    $inactiveSalesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
        'is_active' => false,
    ]);

    $this->actingAs($user)
        ->from(route('bookings.index'))
        ->post(route('bookings.store'), [
            'salesperson_id' => $inactiveSalesperson->id,
            'payment_status' => 'unpaid',
            'deposit_status' => 'unpaid',
            'balance_status' => 'unpaid',
            'deposit_amount_received' => '0.00',
            'balance_amount_received' => '0.00',
            'customer_name' => 'Example Customer',
            'customer_category' => 'government',
            'price_category' => 'normal',
            'phone' => '0123456789',
            'adult_count' => 1,
            'children_count' => 0,
            'infant_count' => 0,
            'adult_price' => '10.00',
            'children_price' => '5.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
        ])
        ->assertSessionHasErrors('salesperson_id');

    $activeSalesperson = Salesperson::create([
        'name' => 'Amir',
        'normalized_name' => 'amir',
    ]);

    $this->from(route('bookings.index'))
        ->post(route('bookings.store'), [
            'salesperson_id' => $activeSalesperson->id,
            'payment_status' => 'unpaid',
            'deposit_status' => 'unpaid',
            'balance_status' => 'unpaid',
            'deposit_amount_received' => '0.00',
            'balance_amount_received' => '0.00',
            'customer_name' => 'Example Customer',
            'customer_category' => 'other',
            'price_category' => 'normal',
            'phone' => '0123456789',
            'adult_count' => 1,
            'children_count' => 0,
            'infant_count' => 0,
            'adult_price' => '10.00',
            'children_price' => '5.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
        ])
        ->assertSessionHasErrors('customer_category');

    $this->assertDatabaseCount('bookings', 0);
});

test('booking creation rejects unknown price categories', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->from(route('bookings.index'))
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'payment_status' => 'unpaid',
            'deposit_status' => 'unpaid',
            'balance_status' => 'unpaid',
            'deposit_amount_received' => '0.00',
            'balance_amount_received' => '0.00',
            'customer_name' => 'Example Customer',
            'customer_category' => 'government',
            'price_category' => 'special',
            'phone' => '0123456789',
            'adult_count' => 1,
            'children_count' => 0,
            'infant_count' => 0,
            'adult_price' => '10.00',
            'children_price' => '5.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
        ])
        ->assertSessionHasErrors('price_category');

    $this->assertDatabaseCount('bookings', 0);
});

test('booking creation requires at least one guest across the age groups', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->from(route('bookings.index'))
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'payment_status' => 'unpaid',
            'deposit_status' => 'unpaid',
            'balance_status' => 'unpaid',
            'deposit_amount_received' => '0.00',
            'balance_amount_received' => '0.00',
            'customer_name' => 'Example Customer',
            'customer_category' => 'government',
            'price_category' => 'normal',
            'phone' => '0123456789',
            'adult_count' => 0,
            'children_count' => 0,
            'infant_count' => 0,
            'adult_price' => '10.00',
            'children_price' => '5.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
        ])
        ->assertSessionHasErrors('adult_count');

    $this->assertDatabaseCount('bookings', 0);
});

test('authenticated users can maintain the active salesperson list', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from(route('salespeople.index'))
        ->post(route('salespeople.store'), ['name' => '  Alya  '])
        ->assertRedirect(route('salespeople.index'));

    $salesperson = Salesperson::query()->sole();

    expect($salesperson->name)->toBe('Alya')
        ->and($salesperson->normalized_name)->toBe('alya')
        ->and($salesperson->is_active)->toBeTrue();

    $this->patch(route('salespeople.update', $salesperson), ['is_active' => false])
        ->assertRedirect(route('salespeople.index'));

    expect($salesperson->refresh()->is_active)->toBeFalse();
});

test('salespeople can be added from the booking form', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from(route('bookings.index'))
        ->post(route('salespeople.store'), ['name' => 'Alya'])
        ->assertRedirect(route('bookings.index'));

    $this->assertDatabaseHas('salespeople', [
        'name' => 'Alya',
        'normalized_name' => 'alya',
        'is_active' => true,
    ]);
});

test('salesperson names are unique regardless of letter case', function () {
    $user = User::factory()->create();
    Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->from(route('salespeople.index'))
        ->post(route('salespeople.store'), ['name' => 'ALYA'])
        ->assertSessionHasErrors('name');

    $this->assertDatabaseCount('salespeople', 1);
});
