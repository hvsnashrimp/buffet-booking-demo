<?php

namespace Database\Factories;

use App\Models\Booking;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'customer_name' => fake()->name(),
            'phone' => fake()->phoneNumber(),
            'starts_at' => fake()->dateTimeBetween('+1 week', '+6 months'),
            'guest_count' => fake()->numberBetween(1, 100),
            'package' => fake()->words(2, true),
            'payment_status' => fake()->randomElement(['not_paid', 'deposit_paid', 'paid']),
            'notes' => fake()->optional()->sentence(),
            'salesperson_name' => fake()->name(),
        ];
    }
}
