<?php

namespace Database\Seeders;

use App\Models\Salesperson;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SalespersonSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (config('booking.initial_salespeople', []) as $name) {
            $name = Str::squish($name);

            if ($name === '') {
                continue;
            }

            Salesperson::query()->updateOrCreate(
                ['normalized_name' => Str::lower($name)],
                ['name' => $name, 'is_active' => true],
            );
        }
    }
}
