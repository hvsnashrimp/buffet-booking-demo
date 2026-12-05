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
            $table->renameColumn('booking_date', 'reservation_date');
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->date('buffet_date')->nullable()->after('reservation_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('buffet_date');
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->renameColumn('reservation_date', 'booking_date');
        });
    }
};
