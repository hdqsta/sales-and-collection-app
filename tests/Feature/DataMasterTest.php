<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\MasterData;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;
use Tests\TestCase;

class DataMasterTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    private const HEADER = ['customer_id', 'nama_pelanggan', 'no_kontrak', 'invoice_id', 'total_tagihan', 'tanggal_jatuh_tempo', 'status_pembayaran'];

    private function admin(): User
    {
        return User::where('username', 'admin')->firstOrFail();
    }

    private function xlsx(array $rows): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'dm');
        $writer = new Writer;
        $writer->openToFile($path);
        foreach ([self::HEADER, ...$rows] as $row) {
            $writer->addRow(Row::fromValues($row));
        }
        $writer->close();

        return new UploadedFile($path, 'aging.xlsx', null, null, true);
    }

    private function upload(UploadedFile $file)
    {
        return $this->actingAs($this->admin())->post('/data-master/upload', [
            'file' => $file,
            'periode' => 'Desember 2026',
            'keterangan' => 'Upload mingguan',
        ]);
    }

    public function test_xlsx_upload_imports_valid_rows_and_reports_invalid_ones(): void
    {
        $response = $this->upload($this->xlsx([
            ['900000000001', 'PT Baru Satu', 'K-001/DEMO', '2599000001', 1500000, new \DateTimeImmutable('2026-12-20'), 'unpaid'],
            ['900000000002', 'PT Baru Dua', '', '2599000002', 'Rp 2.750.000', '31/12/2026', ''],
            ['', 'Tanpa ID', '', '2599000003', 1000, '2026-12-20', ''],
            ['900000000004', 'PT Tanggal Salah', '', '2599000004', 1000, 'bukan tanggal', ''],
            ['900000000005', 'PT Status Salah', '', '2599000005', 1000, '2026-12-20', 'lunas'],
        ]));

        $result = $response->assertRedirect('/data-master')->getSession()->get('import_result');

        $this->assertSame(2, $result["created"], json_encode($result["errors"]));
        $this->assertSame(0, $result['updated']);
        $this->assertSame([4, 5, 6], array_column($result['errors'], 'row'));

        $this->assertSame('PT Baru Satu', Customer::find('900000000001')->nama_pelanggan);
        $this->assertEquals(2750000, Invoice::find('2599000002')->total_tagihan);
        $this->assertSame('2026-12-31', substr((string) Invoice::find('2599000002')->tanggal_jatuh_tempo, 0, 10));
        $this->assertNull(Invoice::find('2599000003'));

        $master = MasterData::where('customer_id', '900000000001')->firstOrFail();
        $this->assertSame('Desember 2026', $master->periode);
        $this->assertSame('ADM001', $master->upload_by);
        $this->assertSame('K-001/DEMO', $master->no_kontrak);
        $this->assertSame(now()->toDateString(), substr((string) $master->tanggal_upload, 0, 10));
    }

    public function test_reupload_updates_existing_invoice_but_keeps_confirmed_payment(): void
    {
        $invoice = Invoice::firstOrFail();
        $invoice->update(['status_pembayaran' => 'paid']);

        $result = $this->upload($this->xlsx([
            [$invoice->customer_id, 'Nama Diperbarui', '', $invoice->invoice_id, 999000, '2027-01-15', ''],
        ]))->getSession()->get('import_result');

        $this->assertSame(['created' => 0, 'updated' => 1], array_intersect_key($result, ['created' => 0, 'updated' => 0]));
        $invoice->refresh();
        $this->assertEquals(999000, $invoice->total_tagihan);
        $this->assertSame('paid', $invoice->status_pembayaran);
        $this->assertSame('Nama Diperbarui', $invoice->customer->nama_pelanggan);
    }

    public function test_semicolon_csv_from_indonesian_excel_is_supported(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'dm');
        file_put_contents($path, implode("\n", [
            implode(';', self::HEADER),
            '900000000010;CV Titik Koma;;2599000010;1.250.000;15/01/2027;unpaid',
        ]));

        $result = $this->upload(new UploadedFile($path, 'aging.csv', 'text/csv', null, true))
            ->getSession()->get('import_result');

        $this->assertSame(1, $result['created'], json_encode($result['errors']));
        $this->assertEquals(1250000, Invoice::find('2599000010')->total_tagihan);
    }

    public function test_file_without_required_columns_is_rejected_with_message(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'dm');
        file_put_contents($path, "nama,alamat\nPT A,Jl. B\n");

        $result = $this->upload(new UploadedFile($path, 'salah.csv', 'text/csv', null, true))
            ->getSession()->get('import_result');

        $this->assertSame(0, $result['created']);
        $this->assertStringContainsString('customer_id', $result['errors'][0]['message']);
    }

    public function test_template_downloads_as_xlsx(): void
    {
        $this->actingAs($this->admin())->get('/data-master/template')
            ->assertOk()
            ->assertDownload('template-data-master.xlsx');
    }

    public function test_only_admin_can_use_data_master(): void
    {
        $sales = User::where('username', 'sales')->firstOrFail();

        $this->actingAs($sales)->get('/data-master')->assertForbidden();
        $this->actingAs($sales)->post('/data-master/upload', [])->assertForbidden();
    }
}
