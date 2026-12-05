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

    // Jenis surat sesuai laporan (nilai = enum kolom tipe_surat)
    public const TYPES = [
        'peringatan' => 'Surat Peringatan',
        'konfirmasi_outstanding' => 'Surat Konfirmasi Outstanding',
        'surat_hutang' => 'Surat Pengakuan Hutang',
    ];

    private const ROMAWI = [1 => 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

    public function invoice()
    {
        return $this->belongsTo(Invoice::class, 'invoice_id', 'invoice_id');
    }

    /**
     * Nomor surat urut per bulan, mis. 007/COLL/ICON+/XII/2026.
     * shortcut: count+1 bisa dobel bila dua surat dibuat bersamaan; pakai tabel sequence/lock jika pengguna banyak.
     */
    public static function nextNumber(?\DateTimeInterface $date = null): string
    {
        $date ??= now();
        $sequence = static::whereYear('tanggal_surat', $date->format('Y'))
            ->whereMonth('tanggal_surat', $date->format('n'))
            ->count() + 1;

        return sprintf('%03d/COLL/ICON+/%s/%s', $sequence, self::ROMAWI[(int) $date->format('n')], $date->format('Y'));
    }

    public function getTipeLabelAttribute(): string
    {
        return self::TYPES[$this->tipe_surat] ?? $this->tipe_surat;
    }
}
