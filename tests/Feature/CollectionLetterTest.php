<?php

namespace Tests\Feature;

use App\Models\CollectionLetter;
use App\Models\FollowUp;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CollectionLetterTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    private function collection(): User
    {
        return User::where('username', 'collection')->firstOrFail();
    }

    private function payload(array $override = []): array
    {
        return array_merge([
            'invoice_id' => Invoice::firstOrFail()->invoice_id,
            'tipe_surat' => 'peringatan',
            'periode_mulai' => now()->subMonth()->toDateString(),
            'periode_akhir' => now()->toDateString(),
            'jatuh_tempo_surat' => now()->addDays(14)->toDateString(),
            'catatan' => 'Sudah dihubungi via telepon',
        ], $override);
    }

    public static function letterTypes(): array
    {
        return array_map(fn ($type) => [$type], array_keys(CollectionLetter::TYPES));
    }

    #[DataProvider('letterTypes')]
    public function test_collection_can_create_each_letter_type(string $type): void
    {
        $before = CollectionLetter::count();

        $this->actingAs($this->collection())
            ->post('/collection/letter', $this->payload(['tipe_surat' => $type]))
            ->assertSessionHasNoErrors();

        $this->assertSame($before + 1, CollectionLetter::count());
        $letter = CollectionLetter::where('tipe_surat', $type)->where('letter_id', 'not like', 'LET-DEMO-%')->firstOrFail();
        $this->assertMatchesRegularExpression('#^\d{3}/COLL/ICON\+/[IVX]+/\d{4}$#', $letter->no_surat);
        $this->assertTrue(FollowUp::where('catatan', 'like', "%{$letter->no_surat}%Sudah dihubungi%")->exists());
    }

    public function test_letter_numbers_are_sequential_within_month(): void
    {
        $this->actingAs($this->collection())->post('/collection/letter', $this->payload());
        $this->actingAs($this->collection())->post('/collection/letter', $this->payload());

        $numbers = CollectionLetter::orderBy('no_surat')->pluck('no_surat')->map(fn ($n) => (int) $n)->all();
        $this->assertSame(range(1, count($numbers)), $numbers);
    }

    public function test_invalid_letter_input_is_rejected(): void
    {
        $this->actingAs($this->collection())
            ->post('/collection/letter', $this->payload([
                'tipe_surat' => 'surat_isolir',
                'periode_akhir' => now()->subYear()->toDateString(),
                'jatuh_tempo_surat' => now()->subDay()->toDateString(),
            ]))
            ->assertSessionHasErrors(['tipe_surat', 'periode_akhir', 'jatuh_tempo_surat']);
    }

    #[DataProvider('letterTypes')]
    public function test_letter_print_page_shows_required_fields(string $type): void
    {
        $letter = CollectionLetter::with('invoice.customer')->where('tipe_surat', $type)->firstOrFail();

        $this->actingAs($this->collection())
            ->get("/collection/letters/{$letter->letter_id}/print")
            ->assertOk()
            ->assertSee($letter->no_surat)
            ->assertSee(CollectionLetter::TYPES[$type])
            ->assertSee($letter->invoice->customer->nama_pelanggan)
            ->assertSee(number_format($letter->nilai_tagihan, 0, ',', '.'))
            ->assertSee('DOKUMEN DEMO');
    }

    public function test_sales_cannot_print_letters(): void
    {
        $letter = CollectionLetter::firstOrFail();
        $sales = User::where('username', 'sales')->firstOrFail();

        $this->actingAs($sales)->get("/collection/letters/{$letter->letter_id}/print")->assertForbidden();
    }
}
