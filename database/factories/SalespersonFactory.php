<?php

namespace Database\Factories;

use App\Models\Salesperson;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Salesperson>
 */
class SalespersonFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->name();

        return [
            'name' => $name,
            'normalized_name' => mb_strtolower($name),
            'is_active' => true,
        ];
    }
}
