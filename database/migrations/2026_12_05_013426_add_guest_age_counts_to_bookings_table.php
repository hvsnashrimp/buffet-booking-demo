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
            $table->unsignedSmallInteger('adult_count')->default(0)->after('price_category');
            $table->unsignedSmallInteger('children_count')->default(0)->after('adult_count');
            $table->unsignedSmallInteger('infant_count')->default(0)->after('children_count');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn(['adult_count', 'children_count', 'infant_count']);
        });
    }
};
