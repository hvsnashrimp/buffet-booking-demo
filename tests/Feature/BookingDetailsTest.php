<?php

use App\Models\Booking;
use App\Models\Salesperson;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

test('booking detail and payment update routes are unavailable', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'payment_status' => 'unpaid',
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
            'voucher_number' => 'VCH-1001',
            'table_number' => 'A12',
        ])
        ->assertRedirect(route('bookings.index'));

    $booking = Booking::query()->sole();

    $this->get('/bookings/'.$booking->id)->assertStatus(405);
    $this->patch('/bookings/'.$booking->id.'/payment-details', [
        'payment_status' => 'unpaid',
        'deposit_amount_received' => '100.00',
        'balance_amount_received' => '0.00',
        'receipt_number' => 'RCT-1001',
        'voucher_number' => 'VCH-1002',
    ])->assertNotFound();

    $this->assertDatabaseHas('bookings', [
        'id' => $booking->id,
        'payment_status' => 'unpaid',
        'deposit_amount_received' => '0.00',
        'balance_amount_received' => '0.00',
        'receipt_number' => null,
        'voucher_number' => 'VCH-1001',
    ]);
});

test('users can edit a booking from the bookings list', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);
    $editor = Salesperson::create([
        'name' => 'Amir',
        'normalized_name' => 'amir',
    ]);

    $this->actingAs($user)
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'payment_status' => 'unpaid',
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
            'voucher_number' => 'VCH-1001',
            'table_number' => 'A12',
        ])
        ->assertRedirect(route('bookings.index'));

    $booking = Booking::query()->sole();

    $editData = [
        'salesperson_id' => $salesperson->id,
        'edited_by_salesperson_id' => $editor->id,
        'customer_name' => 'updated guest',
        'customer_category' => 'corporate',
        'price_category' => 'others',
        'phone' => '0198765432',
        'adult_count' => 3,
        'children_count' => 1,
        'infant_count' => 1,
        'adult_price' => '100.00',
        'children_price' => '50.00',
        'infant_price' => '0.00',
        'buffet_date' => '2026-12-21',
        'table_number' => 'B05',
        'payment_status' => 'unpaid',
        'deposit_amount_received' => '100.00',
        'balance_amount_received' => '50.00',
        'receipt_number' => 'RCT-1001',
        'voucher_number' => 'VCH-1002',
        'remarks' => 'Updated booking details',
    ];

    $this->patch(route('bookings.update', $booking), $editData)
        ->assertRedirect(route('bookings.index'));

    $history = DB::table('booking_edit_histories')->sole();
    $changedFields = json_decode($history->changed_fields, true, flags: JSON_THROW_ON_ERROR);

    expect($changedFields)->toEqualCanonicalizing([
        'customer_name',
        'customer_category',
        'price_category',
        'phone',
        'adult_count',
        'infant_count',
        'buffet_date',
        'table_number',
        'deposit_amount_received',
        'balance_amount_received',
        'receipt_number',
        'voucher_number',
        'remarks',
    ]);

    $this->assertDatabaseHas('bookings', [
        'id' => $booking->id,
        'edited_by_salesperson_id' => $editor->id,
        'customer_name' => 'Updated Guest',
        'customer_category' => 'corporate',
        'price_category' => 'others',
        'phone' => '0198765432',
        'adult_count' => 3,
        'children_count' => 1,
        'infant_count' => 1,
        'buffet_date' => '2026-12-21 00:00:00',
        'table_number' => 'B05',
        'payment_status' => 'unpaid',
        'deposit_amount_received' => '100.00',
        'balance_amount_received' => '50.00',
        'receipt_number' => 'RCT-1001',
        'voucher_number' => 'VCH-1002',
        'remarks' => 'Updated booking details',
    ]);

    $anotherEditor = Salesperson::create([
        'name' => 'Sara',
        'normalized_name' => 'sara',
    ]);

    $this->patch(
        route('bookings.update', $booking),
        array_merge($editData, ['edited_by_salesperson_id' => $anotherEditor->id]),
    )->assertRedirect(route('bookings.index'));
    $this->assertDatabaseCount('booking_edit_histories', 1);

    $inactiveEditor = Salesperson::create([
        'name' => 'Noor',
        'normalized_name' => 'noor',
        'is_active' => false,
    ]);

    $this->from(route('bookings.index'))
        ->patch(
            route('bookings.update', $booking),
            array_merge($editData, ['edited_by_salesperson_id' => $inactiveEditor->id]),
        )
        ->assertSessionHasErrors('edited_by_salesperson_id');

    $this->assertDatabaseHas('bookings', [
        'id' => $booking->id,
        'edited_by_salesperson_id' => $editor->id,
    ]);

    $this->get(route('booking-history.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('booking-history/index')
            ->has('histories', 1)
            ->where('histories.0.editor_name', $editor->name)
            ->where('histories.0.booking_id', $booking->id)
            ->where('histories.0.customer_name', 'Updated Guest')
            ->where('histories.0.changed_fields', $changedFields)
            ->has('histories.0.edited_at'),
        );

    $this->get(route('bookings.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('bookings/index')
            ->where('bookings.0.customer_name', 'Updated Guest')
            ->where('bookings.0.total_amount', '350.00')
            ->where('bookings.0.receipt_number', 'RCT-1001')
            ->where('bookings.0.voucher_number', 'VCH-1002')
            ->where('bookings.0.edited_by.id', $editor->id)
            ->where('bookings.0.edited_by.name', $editor->name),
        );

    $this->delete(route('bookings.destroy', $booking))
        ->assertRedirect(route('bookings.index'));

    $this->assertDatabaseMissing('bookings', ['id' => $booking->id]);
    $this->assertDatabaseMissing('booking_edit_histories', [
        'booking_id' => $booking->id,
    ]);
});

test('booking updates reject paid totals that do not match the booking value', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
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
            'payment_status' => 'unpaid',
            'deposit_amount_received' => '0.00',
            'balance_amount_received' => '0.00',
        ]);

    $booking = Booking::query()->sole();

    $this->from(route('bookings.index'))
        ->patch(route('bookings.update', $booking), [
            'salesperson_id' => $salesperson->id,
            'edited_by_salesperson_id' => $salesperson->id,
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
            'payment_status' => 'paid',
            'deposit_amount_received' => '100.00',
            'balance_amount_received' => '0.00',
        ])
        ->assertSessionHasErrors('deposit_amount_received');

    $this->assertDatabaseHas('bookings', [
        'id' => $booking->id,
        'payment_status' => 'unpaid',
        'deposit_amount_received' => '0.00',
    ]);
    $this->assertDatabaseCount('booking_edit_histories', 0);
});

test('booking creation rejects invalid status and overlong receipt or voucher numbers', function () {
    $user = User::factory()->create();
    $salesperson = Salesperson::create([
        'name' => 'Alya',
        'normalized_name' => 'alya',
    ]);

    $this->actingAs($user)
        ->from(route('bookings.index'))
        ->post(route('bookings.store'), [
            'salesperson_id' => $salesperson->id,
            'payment_status' => 'partial',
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
            'receipt_number' => str_repeat('R', 101),
            'voucher_number' => str_repeat('V', 101),
        ])
        ->assertSessionHasErrors([
            'payment_status',
            'receipt_number',
            'voucher_number',
        ]);

    $this->assertDatabaseCount('bookings', 0);
});

test('paid bookings record the full amount and require it to equal the total', function () {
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
            'deposit_amount_received' => '250.00',
            'receipt_number' => 'RCT-2001',
        ])
        ->assertRedirect(route('bookings.index'));

    $booking = Booking::query()->sole();

    expect($booking->payment_status)->toBe('paid')
        ->and($booking->deposit_amount_received)->toBe('250.00')
        ->and($booking->balance_amount_received)->toBe('0.00');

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
        ])
        ->assertSessionHasErrors('deposit_amount_received');

    $this->assertDatabaseCount('bookings', 1);
});
