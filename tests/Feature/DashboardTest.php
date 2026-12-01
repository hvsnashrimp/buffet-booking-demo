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

test('the database only has the users table besides migration bookkeeping', function () {
    $this->assertTrue(Schema::hasTable('users'));

    foreach ([
        'bookings',
        'booking_edits',
        'salespeople',
        'password_reset_tokens',
        'sessions',
        'cache',
        'cache_locks',
        'jobs',
        'job_batches',
        'failed_jobs',
    ] as $table) {
        $this->assertFalse(Schema::hasTable($table), "Unexpected table [{$table}] exists.");
    }
});

test('booking and salesperson routes are no longer available', function () {
    $this->get('/bookings')->assertNotFound();
    $this->post('/salespeople')->assertNotFound();
});
