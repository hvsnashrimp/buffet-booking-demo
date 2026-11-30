<?php

use App\Models\Booking;
use App\Models\Salesperson;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('salespeople can be added to the booking dropdown', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('salespeople.store'), ['name' => '  Alex   Tan '])
        ->assertRedirect();

    $salesperson = Salesperson::query()->firstOrFail();

    expect($salesperson->name)->toBe('Alex Tan')
        ->and($salesperson->normalized_name)->toBe('alex tan')
        ->and($salesperson->is_active)->toBeTrue();

    $this->get(route('bookings.create'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('bookings/form')
            ->where('salespeople.0.name', 'Alex Tan'),
        );
});

test('duplicate salesperson names are rejected case insensitively', function () {
    $user = User::factory()->create();
    Salesperson::factory()->create([
        'name' => 'Alex Tan',
        'normalized_name' => 'alex tan',
    ]);

    $this->actingAs($user)
        ->from(route('bookings.create'))
        ->post(route('salespeople.store'), ['name' => 'ALEX TAN'])
        ->assertSessionHasErrors('name');

    $this->assertDatabaseCount('salespeople', 1);
});

test('removing a salesperson hides them from selections but preserves booking history', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::factory()->create([
        'name' => 'Alex Tan',
        'normalized_name' => 'alex tan',
    ]);
    $booking = Booking::factory()->create([
        'salesperson_name' => $salesperson->name,
    ]);

    $this->actingAs($user)
        ->delete(route('salespeople.destroy', $salesperson))
        ->assertRedirect();

    expect($salesperson->refresh()->is_active)->toBeFalse();
    expect($booking->refresh()->salesperson_name)->toBe('Alex Tan');

    $this->get(route('bookings.create'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('bookings/form')
            ->has('salespeople', 0),
        );
});
