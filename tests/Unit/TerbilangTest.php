<?php

namespace Tests\Unit;

use App\Support\Terbilang;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class TerbilangTest extends TestCase
{
    public static function cases(): array
    {
        return [
            [0, 'Nol Rupiah'],
            [11, 'Sebelas Rupiah'],
            [15, 'Lima Belas Rupiah'],
            [100, 'Seratus Rupiah'],
            [1_000, 'Seribu Rupiah'],
            [1_100, 'Seribu Seratus Rupiah'],
            [2_000_000, 'Dua Juta Rupiah'],
            [18_675_667, 'Delapan Belas Juta Enam Ratus Tujuh Puluh Lima Ribu Enam Ratus Enam Puluh Tujuh Rupiah'],
            [1_250_000_000, 'Satu Miliar Dua Ratus Lima Puluh Juta Rupiah'],
        ];
    }

    #[DataProvider('cases')]
    public function test_converts_number_to_indonesian_words(int $amount, string $expected): void
    {
        $this->assertSame($expected, Terbilang::rupiah($amount));
    }
}
