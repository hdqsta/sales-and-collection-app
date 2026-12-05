<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Ubah ENUM yang kaku menjadi VARCHAR(50) agar status progress fleksibel
        Schema::table('follow_ups', function (Blueprint $table) {
            $table->string('status_progress', 50)->change();
        });
    }

    public function down(): void
    {
        // Tidak dikembalikan ke ENUM: data status baru bisa tidak muat.
    }
};
