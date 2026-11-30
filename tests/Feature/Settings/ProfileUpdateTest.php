<?php

use App\Models\User;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('profile information can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Sales Team',
            'username' => 'sales',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Sales Team');
    expect($user->username)->toBe('sales');
});

test('username is stored in lowercase so the shared account can still log in', function () {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Sales Team',
            'username' => 'SALES-TEAM',
        ])
        ->assertSessionHasNoErrors();

    expect($user->refresh()->username)->toBe('sales-team');

    $this->post(route('logout'));

    $this->post(route('login.store'), [
        'username' => 'SALES-TEAM',
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
});

test('username must be unique regardless of case', function () {
    User::factory()->create(['username' => 'sales']);

    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->patch(route('profile.update'), [
            'name' => 'Sales Team',
            'username' => 'SALES',
        ]);

    $response
        ->assertSessionHasErrors('username')
        ->assertRedirect(route('profile.edit'));
});

test('the shared account cannot be deleted from the profile page', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete('/settings/profile');

    $response->assertMethodNotAllowed();
    expect($user->fresh())->not->toBeNull();
});
