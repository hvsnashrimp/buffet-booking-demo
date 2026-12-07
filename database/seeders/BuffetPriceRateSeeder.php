<?php

namespace Database\Seeders;

use App\Models\BuffetPriceRate;
use Illuminate\Database\Seeder;

class BuffetPriceRateSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (BuffetPriceRate::FIXED_PRICE_CATEGORIES as $category) {
            BuffetPriceRate::query()->firstOrCreate(
                ['category' => $category],
                ['adult_price' => null, 'children_price' => null],
            );
        }
    }
}
