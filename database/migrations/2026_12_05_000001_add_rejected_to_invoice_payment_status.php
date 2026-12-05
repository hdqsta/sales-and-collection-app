<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Admin bisa menolak pembayaran (CashInController::reject), tapi enum awal tidak punya nilai 'rejected'.
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->enum('status_pembayaran', ['unpaid', 'partial', 'paid', 'rejected'])->change();
        });
    }

    public function down(): void
    {
        DB::table('invoices')->where('status_pembayaran', 'rejected')->update(['status_pembayaran' => 'unpaid']);

        Schema::table('invoices', function (Blueprint $table) {
            $table->enum('status_pembayaran', ['unpaid', 'partial', 'paid'])->change();
        });
    }
};
