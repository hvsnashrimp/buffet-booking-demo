<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

#[Signature('sales:account')]
#[Description('Create or update the shared sales login account')]
class CreateSharedSalesAccount extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $accounts = User::query()->limit(2)->get();

        if ($accounts->count() > 1) {
            $this->error('More than one login account exists. Remove extra accounts before continuing.');

            return self::FAILURE;
        }

        $account = $accounts->first() ?? new User();
        $username = trim((string) $this->ask('Shared login username', $account->username ?: 'sales'));

        if ($username === '' || mb_strlen($username) > 255) {
            $this->error('The username must contain between 1 and 255 characters.');

            return self::FAILURE;
        }

        $password = $this->secret('Shared login password');
        $passwordConfirmation = $this->secret('Confirm shared login password');

        if (! is_string($password) || mb_strlen($password) < 12 || $password !== $passwordConfirmation) {
            $this->error('The password must be at least 12 characters and both entries must match.');

            return self::FAILURE;
        }

        $account->name = 'Sales Team';
        $account->username = Str::lower($username);
        $account->password = $password;
        $account->save();

        $this->info('The shared sales account is ready.');

        return self::SUCCESS;
    }
}
