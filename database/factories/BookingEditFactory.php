<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\BookingEdit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BookingEdit>
 */
class BookingEditFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'booking_id' => Booking::factory(),
            'salesperson_name' => fake()->name(),
            'changes' => [
                'guest_count' => ['from' => 10, 'to' => 12],
            ],
            'edited_at' => now(),
        ];
    }
}
