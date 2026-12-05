<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Support\Terbilang;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InvoiceController extends Controller
{
    public function index(Request $request)
    {
        // Invoice sales = invoice yang sudah di-follow-up (laporan 4.10.7)
        $query = Invoice::with(['customer', 'latestFollowUp'])
            ->whereHas('followUps')
            ->orderBy('created_at', 'desc');

        // 1. Filter Search (Invoice ID / Nama Pelanggan)
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('invoice_id', 'like', "%{$search}%")
                  ->orWhereHas('customer', function ($c) use ($search) {
                      $c->where('nama_pelanggan', 'like', "%{$search}%")
                        ->orWhere('customer_id', 'like', "%{$search}%");
                  });
            });
        }

        // 2. Filter Tanggal
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->whereBetween('tanggal_invoice', [
                $request->start_date, 
                $request->end_date
            ]);
        }

        // 3. Filter Status (Paid/Unpaid)
        // Mapping: 'paid' -> Confirmed, 'unpaid' -> Pending
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status_pembayaran', $request->status);
        }

        $invoices = $query->paginate(10)->withQueryString();

        return Inertia::render('Sales/Invoice', [
            'invoices' => $invoices,
            'filters' => $request->only(['search', 'status', 'start_date', 'end_date']),
        ]);
    }

    // Halaman cetak invoice (browser print / "Save as PDF")
    public function print(Invoice $invoice)
    {
        $invoice->load(['customer', 'masterData', 'latestFollowUp']);

        // total_tagihan = total akhir; uraikan mundur jadi harga jual + PPN + materai
        // (PPN 12% x DPP nilai lain 11/12 = 11% efektif, materai Rp10.000 di atas Rp5 juta).
        $total = (int) round($invoice->total_tagihan);
        $materai = $total > 5_000_000 ? 10_000 : 0;
        $hargaJual = (int) round(($total - $materai) / 1.11);

        return view('print.invoice', [
            'invoice' => $invoice,
            'rincian' => [
                'harga_jual' => $hargaJual,
                'dpp' => (int) round($hargaJual * 11 / 12),
                'ppn' => $total - $materai - $hargaJual,
                'materai' => $materai,
                'total' => $total,
            ],
            'terbilang' => Terbilang::rupiah($total),
        ]);
    }
}