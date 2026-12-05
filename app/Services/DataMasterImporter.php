<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\MasterData;
use DateTimeInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use OpenSpout\Reader\CSV\Options as CsvOptions;
use OpenSpout\Reader\CSV\Reader as CsvReader;
use OpenSpout\Reader\XLSX\Options as XlsxOptions;
use OpenSpout\Reader\XLSX\Reader as XlsxReader;
use Throwable;

/**
 * Import file aging (xlsx/csv) ke customer, master_data, dan invoice.
 * Baris valid disimpan (upsert); baris salah dilewati dan dilaporkan.
 */
class DataMasterImporter
{
    public const COLUMNS = [
        'customer_id', 'nama_pelanggan', 'no_kontrak', 'invoice_id', 'periode_tagihan',
        'tanggal_invoice', 'total_tagihan', 'tanggal_jatuh_tempo', 'status_pembayaran',
        'alamat', 'pic_name', 'pic_phone',
    ];

    public const REQUIRED = ['customer_id', 'nama_pelanggan', 'invoice_id', 'total_tagihan', 'tanggal_jatuh_tempo'];

    /**
     * @return array{created: int, updated: int, errors: list<array{row: int, message: string}>}
     */
    public function import(string $path, string $extension, string $periode, ?string $keterangan, string $userId, string $fileName): array
    {
        $result = ['created' => 0, 'updated' => 0, 'errors' => []];
        // Baris kosong tetap dihitung agar nomor baris di laporan error sama dengan nomor baris di Excel.
        $reader = strtolower($extension) === 'xlsx'
            ? new XlsxReader(new XlsxOptions(SHOULD_PRESERVE_EMPTY_ROWS: true))
            : new CsvReader(new CsvOptions(SHOULD_PRESERVE_EMPTY_ROWS: true, FIELD_DELIMITER: $this->csvDelimiter($path)));
        $reader->open($path);

        try {
            foreach ($reader->getSheetIterator() as $sheet) {
                $headers = null;
                foreach ($sheet->getRowIterator() as $line => $row) {
                    $values = $row->toArray();

                    if ($headers === null) {
                        $headers = array_map(fn ($h) => Str::snake(trim((string) $h)), $values);
                        $missing = array_diff(self::REQUIRED, $headers);
                        if ($missing) {
                            $result['errors'][] = ['row' => $line, 'message' => 'Kolom wajib tidak ada: '.implode(', ', $missing).'. Gunakan template.'];

                            return $result;
                        }

                        continue;
                    }

                    if ($row->isEmpty() || collect($values)->every(fn ($v) => $v === null || $v === '')) {
                        continue;
                    }

                    $data = array_intersect_key(
                        array_combine($headers, array_pad(array_slice($values, 0, count($headers)), count($headers), null)),
                        array_flip(self::COLUMNS),
                    );

                    try {
                        $outcome = $this->importRow($this->normalize($data), $periode, $keterangan, $userId, $fileName);
                        $result[$outcome]++;
                    } catch (RowError $e) {
                        $result['errors'][] = ['row' => $line, 'message' => $e->getMessage()];
                    } catch (Throwable $e) {
                        report($e);
                        $result['errors'][] = ['row' => $line, 'message' => 'Gagal disimpan, periksa kembali isi baris ini.'];
                    }
                }

                break; // hanya sheet pertama
            }
        } finally {
            $reader->close();
        }

        return $result;
    }

    // Excel berlocale Indonesia menyimpan CSV dengan ";" sebagai pemisah.
    private function csvDelimiter(string $path): string
    {
        $handle = fopen($path, 'r');
        $header = (string) fgets($handle);
        fclose($handle);

        return substr_count($header, ';') > substr_count($header, ',') ? ';' : ',';
    }

    private function normalize(array $data): array
    {
        foreach ($data as $key => $value) {
            if ($value instanceof DateTimeInterface) {
                $data[$key] = $value->format('Y-m-d');
            } elseif (is_string($value)) {
                $data[$key] = trim($value) === '' ? null : trim($value);
            } elseif (is_float($value) && in_array($key, ['customer_id', 'invoice_id'], true)) {
                $data[$key] = number_format($value, 0, '', ''); // ID panjang dibaca Excel sebagai angka
            }
        }

        foreach (['customer_id', 'invoice_id', 'no_kontrak', 'pic_phone'] as $key) {
            if (isset($data[$key]) && ! is_string($data[$key])) {
                $data[$key] = (string) $data[$key];
            }
        }

        if (isset($data['total_tagihan']) && is_string($data['total_tagihan'])) {
            // shortcut: format rupiah ("Rp 1.500.000") dibaca sebagai bilangan bulat; desimal diabaikan.
            $digits = preg_replace('/\D/', '', explode(',', $data['total_tagihan'])[0]);
            $data['total_tagihan'] = $digits === '' ? $data['total_tagihan'] : (int) $digits;
        }

        foreach (['tanggal_invoice', 'tanggal_jatuh_tempo'] as $key) {
            if (is_int($data[$key] ?? null) || is_float($data[$key] ?? null)) {
                // Sel Excel tanpa format tanggal berisi nomor seri (hari sejak 1899-12-30).
                $data[$key] = Carbon::create(1899, 12, 30)->addDays((int) $data[$key])->toDateString();
            } elseif (is_string($data[$key] ?? null) && preg_match('#^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$#', $data[$key], $m)) {
                $data[$key] = sprintf('%04d-%02d-%02d', $m[3], $m[2], $m[1]); // dd/mm/yyyy
            }
        }

        if (isset($data['status_pembayaran'])) {
            $data['status_pembayaran'] = strtolower($data['status_pembayaran']);
        }

        return $data;
    }

    /** @return 'created'|'updated' */
    private function importRow(array $data, string $periode, ?string $keterangan, string $userId, string $fileName): string
    {
        $validator = Validator::make($data, [
            'customer_id' => 'required|string|max:20',
            'nama_pelanggan' => 'required|string|max:150',
            'no_kontrak' => 'nullable|string|max:50',
            'invoice_id' => 'required|string|max:20',
            'periode_tagihan' => 'nullable|string|max:20',
            'tanggal_invoice' => 'nullable|date',
            'total_tagihan' => 'required|numeric|min:0',
            'tanggal_jatuh_tempo' => 'required|date',
            'status_pembayaran' => 'nullable|in:unpaid,partial,paid',
            'pic_phone' => 'nullable|string|max:20',
        ], [
            'required' => 'Kolom :attribute wajib diisi.',
            'date' => 'Kolom :attribute bukan tanggal yang valid (gunakan format tanggal Excel atau dd/mm/yyyy).',
            'numeric' => 'Kolom :attribute harus berupa angka.',
            'min' => 'Kolom :attribute tidak boleh negatif.',
            'max' => 'Kolom :attribute terlalu panjang (maks. :max karakter).',
            'string' => 'Kolom :attribute harus berupa teks.',
            'in' => 'Kolom :attribute harus salah satu dari: unpaid, partial, paid.',
        ], array_combine(self::COLUMNS, self::COLUMNS));

        if ($validator->fails()) {
            throw new RowError(implode(' ', $validator->errors()->all()));
        }

        return DB::transaction(function () use ($data, $periode, $keterangan, $userId, $fileName) {
            $customer = Customer::firstOrNew(['customer_id' => $data['customer_id']]);
            $customer->fill(array_filter([
                'nama_pelanggan' => $data['nama_pelanggan'],
                'nomor_kontrak' => $data['no_kontrak'] ?? null,
                'alamat' => $data['alamat'] ?? null,
                'pic_name' => $data['pic_name'] ?? null,
                'pic_phone' => $data['pic_phone'] ?? null,
            ], fn ($v) => $v !== null));
            foreach (['alamat', 'no_telepon', 'email', 'pic_name', 'pic_phone'] as $required) {
                $customer->{$required} ??= '-';
            }
            $customer->save();

            $master = MasterData::firstOrNew(['customer_id' => $customer->customer_id, 'periode' => $periode]);
            $master->master_data_id ??= 'MD-'.strtoupper(Str::random(12));
            $master->fill([
                'tanggal_upload' => now()->toDateString(),
                'upload_by' => $userId,
                'no_kontrak' => $data['no_kontrak'] ?? $master->no_kontrak,
                'keterangan' => $keterangan ?? $master->keterangan,
                'file_source' => $fileName,
            ])->save();

            $invoice = Invoice::firstOrNew(['invoice_id' => $data['invoice_id']]);
            $isNew = ! $invoice->exists;
            $invoice->fill([
                'customer_id' => $customer->customer_id,
                'master_data_id' => $master->master_data_id,
                'no_invoice' => $invoice->no_invoice ?? $data['invoice_id'],
                'tanggal_invoice' => $data['tanggal_invoice'] ?? $invoice->tanggal_invoice ?? now()->toDateString(),
                'tanggal_jatuh_tempo' => Carbon::parse($data['tanggal_jatuh_tempo']),
                'periode_tagihan' => $data['periode_tagihan'] ?? $invoice->periode_tagihan ?? $periode,
                'total_tagihan' => $data['total_tagihan'],
                // Status hanya berubah jika file mengisinya; konfirmasi cash-in di aplikasi tidak tertimpa.
                'status_pembayaran' => $data['status_pembayaran'] ?? $invoice->status_pembayaran ?? 'unpaid',
            ]);
            $invoice->touch();

            return $isNew ? 'created' : 'updated';
        });
    }
}
