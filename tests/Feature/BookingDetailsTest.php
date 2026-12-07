<?php

use App\Models\Booking;
use App\Models\Salesperson;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('users can view booking details and update payment information', function () {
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
            'customer_name' => 'Example Guest',
            'customer_category' => 'personal',
            'price_category' => 'normal',
            'phone' => '0123456789',
            'adult_count' => 2,
            'children_count' => 1,
            'infant_count' => 0,
            'adult_price' => '100.00',
            'children_price' => '50.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
        ])
        ->assertRedirect(route('bookings.index'));

    $booking = Booking::query()->sole();

    $this->get(route('bookings.show', $booking))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('bookings/show')
            ->where('booking.customer_name', 'Example Guest')
            ->where('booking.salesperson.name', 'Alya')
            ->where('booking.total_amount', '250')
            ->where('booking.deposit_status', 'unpaid')
            ->where('booking.balance_status', 'unpaid')
            ->where('booking.receipt_number', null),
        );

    $this->patch(route('bookings.payment-details.update', $booking), [
        'payment_status' => 'unpaid',
        'deposit_status' => 'paid',
        'balance_status' => 'unpaid',
        'deposit_amount_received' => '100.00',
        'balance_amount_received' => '0.00',
        'receipt_number' => 'RCT-1001',
    ])->assertRedirect(route('bookings.show', $booking));

    $this->assertDatabaseHas('bookings', [
        'id' => $booking->id,
        'payment_status' => 'unpaid',
        'deposit_status' => 'paid',
        'balance_status' => 'unpaid',
        'deposit_amount_received' => '100.00',
        'balance_amount_received' => '0.00',
        'receipt_number' => 'RCT-1001',
    ]);
});

test('payment details reject invalid payment statuses', function () {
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
            'customer_name' => 'Example Guest',
            'customer_category' => 'personal',
            'price_category' => 'normal',
            'phone' => '0123456789',
            'adult_count' => 1,
            'children_count' => 0,
            'infant_count' => 0,
            'adult_price' => '100.00',
            'children_price' => '50.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
        ]);

    $booking = Booking::query()->sole();

    $this->from(route('bookings.show', $booking))
        ->patch(route('bookings.payment-details.update', $booking), [
            'payment_status' => 'unpaid',
            'deposit_status' => 'partial',
            'balance_status' => 'settled',
            'deposit_amount_received' => '0.00',
            'balance_amount_received' => '0.00',
            'receipt_number' => str_repeat('R', 101),
        ])
        ->assertSessionHasErrors([
            'deposit_status',
            'balance_status',
            'receipt_number',
        ]);

    $this->assertDatabaseHas('bookings', [
        'id' => $booking->id,
        'payment_status' => 'unpaid',
        'deposit_status' => 'unpaid',
        'balance_status' => 'unpaid',
        'deposit_amount_received' => '0.00',
        'balance_amount_received' => '0.00',
        'receipt_number' => null,
    ]);
});

test('paid bookings mark both payment portions paid and require amounts to equal the total', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'customer_name' => 'Paid Guest',
            'customer_category' => 'personal',
            'price_category' => 'normal',
            'phone' => '0123456789',
            'adult_count' => 2,
            'children_count' => 1,
            'infant_count' => 0,
            'adult_price' => '100.00',
            'children_price' => '50.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
            'payment_status' => 'paid',
            'deposit_amount_received' => '100.00',
            'balance_amount_received' => '150.00',
            'receipt_number' => 'RCT-2001',
        ])
        ->assertRedirect(route('bookings.index'));

    $booking = Booking::query()->sole();

    expect($booking->payment_status)->toBe('paid')
        ->and($booking->deposit_status)->toBe('paid')
        ->and($booking->balance_status)->toBe('paid')
        ->and($booking->deposit_amount_received)->toBe('100.00')
        ->and($booking->balance_amount_received)->toBe('150.00');

    $this->from(route('bookings.index'))
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'customer_name' => 'Invalid Paid Guest',
            'customer_category' => 'personal',
            'price_category' => 'normal',
            'phone' => '0123456789',
            'adult_count' => 2,
            'children_count' => 1,
            'infant_count' => 0,
            'adult_price' => '100.00',
            'children_price' => '50.00',
            'infant_price' => '0.00',
            'buffet_date' => '2026-12-20',
            'payment_status' => 'paid',
            'deposit_amount_received' => '100.00',
            'balance_amount_received' => '149.99',
        ])
        ->assertSessionHasErrors('balance_amount_received');

    $this->assertDatabaseCount('bookings', 1);
});
