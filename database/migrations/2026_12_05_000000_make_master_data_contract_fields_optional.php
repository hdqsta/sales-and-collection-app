<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // File aging dari pusat tidak selalu membawa detail kontrak, jadi kolom ini opsional saat upload.
    public function up(): void
    {
        Schema::table('master_data', function (Blueprint $table) {
            $table->string('no_kontrak', 50)->nullable()->change();
            $table->date('tanggal_mulai_kontrak')->nullable()->change();
            $table->date('tanggal_berakhir_kontrak')->nullable()->change();
            $table->decimal('nilai_kontrak', 15, 2)->nullable()->change();
            $table->enum('periode_pembayaran', ['bulanan', 'triwulan', 'tahunan'])->default('bulanan')->change();
            $table->enum('status_kontrak', ['aktif', 'expired', 'terminated'])->default('aktif')->change();
        });
    }

    public function down(): void
    {
        // Tidak dikembalikan ke NOT NULL: baris hasil upload bisa berisi nilai kosong.
    }
};
