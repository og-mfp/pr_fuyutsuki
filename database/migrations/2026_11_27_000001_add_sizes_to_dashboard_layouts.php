<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dashboard_layouts', function (Blueprint $table) {
            $table->json('sizes')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('dashboard_layouts', function (Blueprint $table) {
            $table->dropColumn('sizes');
        });
    }
};
