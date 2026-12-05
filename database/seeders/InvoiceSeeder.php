<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class InvoiceSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Data Pelanggan (ID Angka 12 Digit)
        $customers = [
            ['id' => '100000000551', 'name' => 'PT Maju Jaya', 'kontrak' => '022/P1/DEMO/2023'],
            ['id' => '100000000552', 'name' => 'CV Berkah Sentosa', 'kontrak' => '023/P1/DEMO/2023'],
            ['id' => '100000000553', 'name' => 'PT Sinar Nusantara', 'kontrak' => '024/P1/DEMO/2023'],
            ['id' => '100000000554', 'name' => 'CV Mitra Digital', 'kontrak' => '025/P1/DEMO/2023'],
            ['id' => '100000000555', 'name' => 'PT Andalas Logistik', 'kontrak' => '026/P1/DEMO/2023'],
        ];

        foreach ($customers as $c) {
            DB::table('customers')->updateOrInsert(
                ['customer_id' => $c['id']],
                [
                    'nama_pelanggan' => $c['name'],
                    'nomor_kontrak' => $c['kontrak'],
                    'alamat' => ['Jl. Kenanga', 'Jl. Angkasa', 'Jl. Melati Raya', 'Jl. Cempaka'][rand(0, 3)] . ' No. ' . rand(1, 100) . ', Palembang',
                    'no_telepon' => '0711-555-' . rand(1000, 9999),
                    'email' => strtolower(str_replace(' ', '', $c['name'])) . '@example.com',
                    'pic_name' => 'Bpk. Manager ' . explode(' ', $c['name'])[1],
                    'pic_phone' => '0711-555-' . rand(1000, 9999),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );

            // Kontrak per pelanggan (seolah hasil upload Data Master)
            DB::table('master_data')->updateOrInsert(
                ['master_data_id' => 'MD-' . $c['id']],
                [
                    'customer_id' => $c['id'],
                    'periode' => now()->translatedFormat('F Y'),
                    'tanggal_upload' => now()->subDays(3)->toDateString(),
                    'upload_by' => 'ADM001',
                    'no_kontrak' => $c['kontrak'],
                    'tanggal_mulai_kontrak' => '2023-01-01',
                    'tanggal_berakhir_kontrak' => now()->addYear()->endOfYear()->toDateString(),
                    'periode_pembayaran' => 'bulanan',
                    'status_kontrak' => 'aktif',
                    'keterangan' => 'Layanan Internet Corporate',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        // 2. Data Invoice
        $invoices = [];
        $followUps = [];
        
        for ($i = 1; $i <= 20; $i++) {
            $cust = $customers[array_rand($customers)];
            
            // Random Tanggal
            $monthsAgo = rand(0, 4); 
            $tglInvoice = Carbon::now()->subMonths($monthsAgo)->subDays(rand(1, 28));
            $jatuhTempo = (clone $tglInvoice)->addDays(30);

            $isPaid = rand(1, 10) > 8; 
            
            // --- UPDATE: ID INVOICE 10 DIGIT BERURUTAN ---
            // Start dari 2500000071, 2500000072, dst.
            $invoiceId = 2500000073 + $i; 
            // ---------------------------------------------

            $invoices[] = [
                'invoice_id' => (string)$invoiceId, // Pastikan jadi string
                'customer_id' => $cust['id'],
                'master_data_id' => 'MD-' . $cust['id'],
                
                // No Invoice mengikuti format ID baru
                'no_invoice' => $invoiceId . '/DEMO/' . date('Y'),
                
                'periode_tagihan' => $tglInvoice->format('F Y'),
                'total_tagihan' => rand(1, 50) * 500000,
                'status_pembayaran' => $isPaid ? 'paid' : 'unpaid', 
                'tanggal_invoice' => $tglInvoice,
                'tanggal_terbit' => $tglInvoice,
                'tanggal_jatuh_tempo' => $jatuhTempo,
                'created_at' => $tglInvoice,
                'updated_at' => now(),
            ];

            // 3. History Follow Up
            if (!$isPaid && rand(0, 1)) {
                $followUps[] = [
                    'follow_up_id' => 'FU-' . time() . $i,
                    'invoice_id' => (string)$invoiceId,
                    'customer_id' => $cust['id'],
                    'sales_staff_id' => 'SAL00' . rand(1, 3),
                    'status_progress' => $status = ['verifikasi_user', 'surat_peringatan', 'isolir'][rand(0, 2)],
                    'catatan' => [
                        'verifikasi_user' => 'PIC dikonfirmasi via telepon, tagihan sudah diterima bagian keuangan.',
                        'surat_peringatan' => 'Belum ada pembayaran setelah jatuh tempo, surat peringatan dikirim ke PIC.',
                        'isolir' => 'Tidak ada respons setelah dua kali dihubungi, layanan diisolir sementara.',
                    ][$status],
                    // Tiap follow-up ketiga targetnya sudah lewat, supaya antrian admin di dashboard tidak kosong.
                    'target_cash_in' => now()->addDays(count($followUps) % 3 === 0 ? -rand(1, 6) : rand(3, 21))->toDateString(),
                    'status_follow_up' => 'sudah',
                    'created_at' => now()->subDays(rand(1, 5)),
                    'updated_at' => now(),
                ];
            }
        }

        DB::table('invoices')->insert($invoices);
        // Follow-up setelah invoice ada (follow_ups.invoice_id punya foreign key).
        DB::table('follow_ups')->insert($followUps);
    }
}