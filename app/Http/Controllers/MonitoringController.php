<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\FollowUp;
use App\Models\User;
use App\Models\CollectionLetter;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Carbon\Carbon;

class MonitoringController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        // ==========================================================
        // 1. LOGIKA UNTUK ADMIN (DASHBOARD STATISTIK)
        // ==========================================================
        if ($user->role === 'administrator') {
            
            // A. Data Cards (Statistik Atas)
            $totalUsers = User::count();
            $totalCustomers = Customer::count();
            
            // Hitung Surat Collection
            $collectionLetters = CollectionLetter::count();
            
            // Total Cash In (Bulan Ini)
            $totalCashIn = Invoice::where('status_pembayaran', 'paid')
                ->whereMonth('updated_at', Carbon::now()->month)
                ->whereYear('updated_at', Carbon::now()->year)
                ->sum('total_tagihan');

            // B. Data Pie Chart (Distribusi Aging)
            $unpaidInvoices = Invoice::where('status_pembayaran', 'unpaid')->get();
            
            $agingStats = [
                'Lancar' => 0, 'Aging 0' => 0, 'Aging 1' => 0,
                'Aging 2' => 0, 'Aging 3' => 0, 'Aging 4' => 0,
            ];

            foreach ($unpaidInvoices as $inv) {
                // Pastikan Accessor 'aging_category' ada di Model Invoice
                $cat = $inv->aging_category; 
                
                if ($cat === 'Lancar') {
                    $agingStats['Lancar']++;
                } else {
                    $key = "Aging $cat";
                    // Pastikan key ada sebelum increment untuk menghindari error
                    if (isset($agingStats[$key])) {
                        $agingStats[$key]++;
                    }
                }
            }

            // C. Data Status Follow Up
            $totalUnpaidCount = Invoice::where('status_pembayaran', 'unpaid')->count();
            $alreadyFollowedUpCount = Invoice::where('status_pembayaran', 'unpaid')
                ->has('followUps')
                ->count();

            // RETURN UNTUK ADMIN (Data Lengkap)
            return Inertia::render('Admin/Monitoring', [
                'stats' => [
                    'total_users' => $totalUsers,
                    'total_customers' => $totalCustomers,
                    'collection_letters' => $collectionLetters,
                    'total_cash_in' => $totalCashIn,
                    'aging_distribution' => $agingStats, // <--- INI YANG HILANG SEBELUMNYA
                    'follow_up_status' => [
                        'sudah' => $alreadyFollowedUpCount,
                        'belum' => max(0, $totalUnpaidCount - $alreadyFollowedUpCount),
                        'total' => $totalUnpaidCount
                    ]
                ]
            ]);
        }

        // ==========================================================
        // 2. QUERY DATA (COMMON UNTUK SALES & COLLECTION)
        // ==========================================================
        
        $query = Invoice::with(['customer', 'followUps.salesStaff'])
            ->orderBy('created_at', 'desc');

        // Filter Search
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

        // Filter Aging
        if ($request->filled('aging_filter') && $request->aging_filter !== 'all') {
            $today = Carbon::now()->startOfDay(); 
            $filter = $request->aging_filter;

            if ($filter === 'lancar') {
                $query->whereDate('tanggal_jatuh_tempo', '>=', $today);
            } elseif (is_numeric($filter)) {
                // Logika aging 0-4 (Sederhana: Lewat jatuh tempo)
                // Sesuaikan logika date range jika perlu presisi bulan
                $query->whereDate('tanggal_jatuh_tempo', '<', $today); 
            }
        }

        // Filter Tanggal
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->whereBetween('tanggal_invoice', [$request->start_date, $request->end_date]);
        }

        // Eksekusi Pagination
        $invoices = $query->paginate(10)->withQueryString();


        // ==========================================================
        // 3. PEMISAHAN TAMPILAN (SALES vs COLLECTION)
        // ==========================================================

        // A. JIKA COLLECTION STAFF
        if ($user->role === 'collection_staff') {
            return Inertia::render('Collection/Monitoring', [
                'invoices' => $invoices,
                'filters' => $request->only(['search', 'aging_filter', 'start_date', 'end_date']),
            ]);
        }

        // B. DEFAULT (SALES STAFF)
        return Inertia::render('Sales/Monitoring', [
            'invoices' => $invoices,
            'filters' => $request->only(['search', 'aging_filter', 'start_date', 'end_date']),
        ]);
    }

    // --- METHOD STORE FOLLOW UP (SALES) ---
    public function storeFollowUp(Request $request)
    {
        $validated = $request->validate([
            'invoice_id' => 'required|exists:invoices,invoice_id',
            'status_progress' => 'required|in:verifikasi_user,verifikasi_pembayaran,mapping_cash_in,surat_peringatan,surat_hutang,isolir,deaktivasi,pullout',
            'catatan' => 'nullable|string',
            // Deaktivasi/pullout = layanan diputus, tidak ada target pembayaran.
            'target_cash_in' => 'nullable|required_unless:status_progress,deaktivasi,pullout|date|after_or_equal:today',
        ]);

        $invoice = Invoice::where('invoice_id', $validated['invoice_id'])->firstOrFail();

        if (in_array($invoice->status_pembayaran, ['paid', 'rejected'], true)) {
            return redirect()->back()->with('error', 'Invoice ini sudah selesai diproses, tidak perlu follow-up.');
        }

        FollowUp::create([
            'follow_up_id' => 'FU-'.strtoupper(Str::random(12)),
            'invoice_id' => $validated['invoice_id'],
            'customer_id' => $invoice->customer_id, 
            'sales_staff_id' => Auth::user()->user_id, 
            'status_progress' => $validated['status_progress'],
            'catatan' => $validated['catatan'] ?? '-',
            'target_cash_in' => $validated['target_cash_in'] ?? null,
            'status_follow_up' => 'sudah',
        ]);

        return redirect()->back()->with('success', 'Follow up berhasil disimpan.');
    }

    // --- METHOD STORE LETTER (COLLECTION) ---
    public function storeLetter(Request $request)
    {
        $validated = $request->validate([
            'invoice_id' => 'required|exists:invoices,invoice_id',
            'tipe_surat' => 'required|in:'.implode(',', array_keys(CollectionLetter::TYPES)),
            'periode_mulai' => 'required|date',
            'periode_akhir' => 'required|date|after_or_equal:periode_mulai',
            'jatuh_tempo_surat' => 'required|date|after_or_equal:today',
            'catatan' => 'nullable|string|max:500',
        ]);

        $invoice = Invoice::where('invoice_id', $validated['invoice_id'])->firstOrFail();
        $noSurat = CollectionLetter::nextNumber();
        $periode = fn ($d) => Carbon::parse($d)->locale('id')->translatedFormat('M Y');

        CollectionLetter::create([
            'letter_id' => 'LET-'.strtoupper(Str::random(12)),
            'no_surat' => $noSurat,
            'invoice_id' => $invoice->invoice_id,
            'tipe_surat' => $validated['tipe_surat'],
            'tanggal_surat' => now(),
            'periode_tagihan' => $periode($validated['periode_mulai']).' - '.$periode($validated['periode_akhir']),
            'nilai_tagihan' => $invoice->total_tagihan,
            'tanggal_jatuh_tempo' => $validated['jatuh_tempo_surat'],
            'aging_category' => is_numeric($invoice->aging_category) ? $invoice->aging_category : 0,
            'created_by' => Auth::user()->user_id,
        ]);

        // Catat juga di riwayat follow-up agar terlacak
        FollowUp::create([
            'follow_up_id' => 'FU-'.strtoupper(Str::random(12)),
            'invoice_id' => $invoice->invoice_id,
            'customer_id' => $invoice->customer_id,
            'sales_staff_id' => Auth::user()->user_id,
            'status_progress' => $validated['tipe_surat'],
            'catatan' => CollectionLetter::TYPES[$validated['tipe_surat']]." No. $noSurat"
                .(empty($validated['catatan']) ? '' : ' — '.$validated['catatan']),
            'status_follow_up' => 'sudah',
        ]);

        return redirect()->back()->with('success', 'Surat berhasil dibuat.');
    }
}
