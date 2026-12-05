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
        Schema::table('bookings', function (Blueprint $table) {
            $table->date('reservation_date')->nullable()->change();
            $table->string('price_category', 32)->nullable()->after('customer_category');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('bookings')
            ->whereNull('reservation_date')
            ->update(['reservation_date' => now()->toDateString()]);

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('price_category');
            $table->date('reservation_date')->nullable(false)->change();
        });
    }
};
