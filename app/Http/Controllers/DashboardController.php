<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\FollowUp;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Antrian kerja per role, paling mendesak di atas:
     * sales = belum di-follow-up, collection = lewat jatuh tempo tanpa surat,
     * admin = target cash-in (follow-up terakhir) sudah tiba tapi belum lunas.
     */
    private function queueFor(string $role): array
    {
        $query = Invoice::with(['customer:customer_id,nama_pelanggan', 'latestFollowUp'])
            ->where('status_pembayaran', 'unpaid');

        match ($role) {
            'sales_staff' => $query->doesntHave('followUps'),
            'collection_staff' => $query->whereDate('tanggal_jatuh_tempo', '<', today())->doesntHave('collectionLetters'),
            default => $query->whereHas('latestFollowUp', fn ($q) => $q->whereDate('target_cash_in', '<=', today())),
        };

        $total = (clone $query)->count();
        $items = $query->orderBy('tanggal_jatuh_tempo')->take(8)->get()->map(fn (Invoice $inv) => [
            'invoice_id' => $inv->invoice_id,
            'customer_id' => $inv->customer_id,
            'nama_pelanggan' => $inv->customer?->nama_pelanggan,
            'total_tagihan' => $inv->total_tagihan,
            'tanggal_jatuh_tempo' => $inv->tanggal_jatuh_tempo ? Carbon::parse($inv->tanggal_jatuh_tempo)->toDateString() : null,
            'status_pembayaran' => $inv->status_pembayaran,
            'aging_category' => $inv->aging_category,
            'days_overdue' => $inv->days_overdue,
            'target_cash_in' => $inv->latestFollowUp?->target_cash_in
                ? Carbon::parse($inv->latestFollowUp->target_cash_in)->toDateString()
                : null,
        ]);

        return ['total' => $total, 'items' => $items];
    }

    public function index(Request $request)
    {
        // 1. Total Tagihan Aktif (Status 'unpaid')
        $tagihanAktif = Invoice::where('status_pembayaran', 'unpaid')->count();

        // 2. Perlu Follow Up (Status 'unpaid' DAN belum pernah ada record di tabel follow_ups)
        $perluFollowUp = Invoice::where('status_pembayaran', 'unpaid')
            ->doesntHave('followUps')
            ->count();

        // 3. Target Tercapai (Persentase nominal 'paid' dibanding total semua tagihan)
        $totalNominal = Invoice::sum('total_tagihan');
        $totalLunas = Invoice::where('status_pembayaran', 'paid')->sum('total_tagihan');
        
        $persentase = $totalNominal > 0 
            ? round(($totalLunas / $totalNominal) * 100) 
            : 0;

        // 4. Aktivitas Tindakan Terakhir (Recent Follow Ups)
        $recentActivities = FollowUp::with(['invoice.customer', 'salesStaff'])
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        return Inertia::render('Dashboard', [
            'queue' => $this->queueFor($request->user()->role),
            'statistik' => [
                'tagihan_aktif' => $tagihanAktif,
                'perlu_follow_up' => $perluFollowUp,
                'persentase_tercapai' => $persentase,
                'recent_activities' => $recentActivities,
            ]
        ]);
    }
}