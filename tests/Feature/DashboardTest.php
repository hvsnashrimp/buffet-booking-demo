<?php

use App\Models\User;
use Illuminate\Support\Facades\Schema;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('the database has booking and salesperson tables', function () {
    $this->assertTrue(Schema::hasTable('users'));
    $this->assertTrue(Schema::hasTable('bookings'));
    $this->assertTrue(Schema::hasTable('salespeople'));
});
