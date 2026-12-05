<?php

namespace App\Support;

/**
 * Angka → kata Bahasa Indonesia, untuk baris "Terbilang" di invoice.
 */
class Terbilang
{
    private const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];

    public static function rupiah(int $amount): string
    {
        return ucwords($amount === 0 ? 'nol' : self::words($amount)).' Rupiah';
    }

    private static function words(int $n): string
    {
        return match (true) {
            $n < 12 => self::SATUAN[$n],
            $n < 20 => self::words($n - 10).' belas',
            $n < 100 => self::join(self::words(intdiv($n, 10)).' puluh', $n % 10),
            $n < 200 => self::join('seratus', $n - 100),
            $n < 1_000 => self::join(self::words(intdiv($n, 100)).' ratus', $n % 100),
            $n < 2_000 => self::join('seribu', $n - 1_000),
            $n < 1_000_000 => self::join(self::words(intdiv($n, 1_000)).' ribu', $n % 1_000),
            $n < 1_000_000_000 => self::join(self::words(intdiv($n, 1_000_000)).' juta', $n % 1_000_000),
            $n < 1_000_000_000_000 => self::join(self::words(intdiv($n, 1_000_000_000)).' miliar', $n % 1_000_000_000),
            default => self::join(self::words(intdiv($n, 1_000_000_000_000)).' triliun', $n % 1_000_000_000_000),
        };
    }

    private static function join(string $head, int $rest): string
    {
        return $rest === 0 ? $head : $head.' '.self::words($rest);
    }
}
