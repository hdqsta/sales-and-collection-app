<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Relasi sebelumnya hanya dijaga di Eloquent. Default RESTRICT: data yang masih dirujuk tidak bisa dihapus.
    private const KEYS = [
        'master_data' => [
            'customer_id' => ['customers', 'customer_id'],
            'upload_by' => ['users', 'user_id'],
        ],
        'invoices' => [
            'customer_id' => ['customers', 'customer_id'],
            'master_data_id' => ['master_data', 'master_data_id'],
        ],
        'follow_ups' => [
            'invoice_id' => ['invoices', 'invoice_id'],
            'customer_id' => ['customers', 'customer_id'],
            'sales_staff_id' => ['users', 'user_id'],
        ],
        'collection_letters' => [
            'invoice_id' => ['invoices', 'invoice_id'],
            'created_by' => ['users', 'user_id'],
        ],
        'cash_ins' => [
            'invoice_id' => ['invoices', 'invoice_id'],
            'customer_id' => ['customers', 'customer_id'],
            'input_by' => ['users', 'user_id'],
        ],
    ];

    public function up(): void
    {
        foreach (self::KEYS as $table => $columns) {
            Schema::table($table, function (Blueprint $t) use ($columns) {
                foreach ($columns as $column => [$on, $references]) {
                    $t->foreign($column)->references($references)->on($on);
                }
            });
        }
    }

    public function down(): void
    {
        foreach (self::KEYS as $table => $columns) {
            Schema::table($table, function (Blueprint $t) use ($columns) {
                foreach (array_keys($columns) as $column) {
                    $t->dropForeign([$column]);
                }
            });
        }
    }
};
