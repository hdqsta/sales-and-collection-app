<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CollectionLetter extends Model
{
    protected $table = 'collection_letters';
    protected $primaryKey = 'letter_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $guarded = [];

    // --- TAMBAHKAN BAGIAN INI ---
    public function invoice()
    {
        // Relasi: CollectionLetter milik satu Invoice
        // Parameter: (Model Tujuan, Foreign Key di tabel ini, Primary Key di tabel tujuan)
        return $this->belongsTo(Invoice::class, 'invoice_id', 'invoice_id');
    }
}