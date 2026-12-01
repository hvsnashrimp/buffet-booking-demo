<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('the shared account command accepts an eight character password', function () {
    $this->artisan('sales:account')
        ->expectsQuestion('Shared login username', 'sales')
        ->expectsQuestion('Shared login password', 'password')
        ->expectsQuestion('Confirm shared login password', 'password')
        ->expectsOutput('The shared sales account is ready.')
        ->assertSuccessful();

    $user = User::query()->sole();

    expect($user->username)->toBe('sales')
        ->and(Hash::check('password', $user->password))->toBeTrue();
});

test('the shared account command rejects a password shorter than eight characters', function () {
    $this->artisan('sales:account')
        ->expectsQuestion('Shared login username', 'sales')
        ->expectsQuestion('Shared login password', 'short12')
        ->expectsQuestion('Confirm shared login password', 'short12')
        ->expectsOutput('The password must be at least 8 characters and both entries must match.')
        ->assertExitCode(1);

    expect(User::query()->count())->toBe(0);
});
