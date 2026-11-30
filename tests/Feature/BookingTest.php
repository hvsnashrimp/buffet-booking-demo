<?php

use App\Models\Booking;
use App\Models\Salesperson;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('authenticated sales staff can create and edit bookings with an edit history', function () {
    $user = User::factory()->create();
    Salesperson::factory()->create([
        'name' => 'Alex Tan',
        'normalized_name' => 'alex tan',
    ]);
    Salesperson::factory()->create([
        'name' => 'Maya Lee',
        'normalized_name' => 'maya lee',
    ]);

    $this->actingAs($user);

    $response = $this->post(route('bookings.store'), [
        'customer_name' => 'Jamie Customer',
        'phone' => '0123456789',
        'starts_at' => '2030-05-10T18:30',
        'guest_count' => 10,
        'package' => 'Ramadan Buffet',
        'payment_status' => 'deposit_paid',
        'notes' => 'Window seating',
        'salesperson_name' => 'Alex Tan',
    ]);

    $booking = Booking::query()->firstOrFail();

    $response->assertRedirect(route('bookings.show', $booking));
    $this->assertDatabaseHas('bookings', [
        'id' => $booking->id,
        'customer_name' => 'Jamie Customer',
        'salesperson_name' => 'Alex Tan',
    ]);

    $this->put(route('bookings.update', $booking), [
        'customer_name' => 'Jamie Customer',
        'phone' => '0123456789',
        'starts_at' => '2030-05-10T18:30',
        'guest_count' => 12,
        'package' => 'Ramadan Buffet',
        'payment_status' => 'deposit_paid',
        'notes' => 'Window seating',
        'salesperson_name' => 'Maya Lee',
    ])->assertRedirect(route('bookings.show', $booking));

    $edit = $booking->edits()->firstOrFail();

    expect($edit->salesperson_name)->toBe('Maya Lee')
        ->and($edit->changes['guest_count'])->toBe(['from' => 10, 'to' => 12]);

    $this->get(route('bookings.show', $booking))
        ->assertInertia(fn (Assert $page) => $page
            ->component('bookings/show')
            ->where('booking.edits.0.salesperson_name', 'Maya Lee')
            ->where('booking.edits.0.changes.guest_count.from', 10)
            ->where('booking.edits.0.changes.guest_count.to', 12),
        );
});

test('booking entry requires an active salesperson', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::factory()->create([
        'name' => 'Alex Tan',
        'normalized_name' => 'alex tan',
        'is_active' => false,
    ]);

    $this->actingAs($user)
        ->post(route('bookings.store'), [
            'customer_name' => 'Jamie Customer',
            'phone' => '0123456789',
            'starts_at' => '2030-05-10T18:30',
            'guest_count' => 10,
            'package' => 'Ramadan Buffet',
            'payment_status' => 'not_paid',
            'notes' => null,
            'salesperson_name' => $salesperson->name,
        ])
        ->assertSessionHasErrors('salesperson_name');

    $this->assertDatabaseCount('bookings', 0);
});

test('guests cannot access booking pages', function () {
    $this->get(route('bookings.index'))
        ->assertRedirect(route('login'));
});
