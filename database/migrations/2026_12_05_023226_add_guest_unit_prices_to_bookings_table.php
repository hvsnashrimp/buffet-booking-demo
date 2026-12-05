<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->decimal('adult_price', 10, 2)->nullable()->after('infant_count');
            $table->decimal('children_price', 10, 2)->nullable()->after('adult_price');
            $table->decimal('infant_price', 10, 2)->nullable()->after('children_price');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn(['adult_price', 'children_price', 'infant_price']);
        });
    }
};
