<?php

namespace Database\Factories;

use App\Models\BuffetPriceRate;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BuffetPriceRate>
 */
class BuffetPriceRateFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'category' => fake()->unique()->randomElement(['early_bird', 'normal', 'walk_in']),
            'adult_price' => fake()->randomFloat(2, 0, 500),
            'children_price' => fake()->randomFloat(2, 0, 500),
        ];
    }
}
