<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('buffet_price_rates', function (Blueprint $table) {
            $table->id();
            $table->string('category', 32)->unique();
            $table->decimal('adult_price', 10, 2)->nullable();
            $table->decimal('children_price', 10, 2)->nullable();
            $table->timestamps();
        });

        $now = now();

        DB::table('buffet_price_rates')->insert(
            array_map(
                fn (string $category): array => [
                    'category' => $category,
                    'adult_price' => null,
                    'children_price' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                ['early_bird', 'normal', 'walk_in'],
            ),
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('buffet_price_rates');
    }
};
