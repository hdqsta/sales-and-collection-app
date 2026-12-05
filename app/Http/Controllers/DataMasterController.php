<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Services\DataMasterImporter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;

class DataMasterController extends Controller
{
    public function index(Request $request)
    {
        $query = Invoice::with(['customer:customer_id,nama_pelanggan', 'masterData:master_data_id,tanggal_upload,periode'])
            ->orderByDesc('updated_at');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(fn ($q) => $q->where('invoice_id', 'like', "%{$search}%")
                ->orWhere('customer_id', 'like', "%{$search}%")
                ->orWhereHas('customer', fn ($c) => $c->where('nama_pelanggan', 'like', "%{$search}%")));
        }

        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->whereHas('masterData', fn ($m) => $m->whereBetween('tanggal_upload', [$request->start_date, $request->end_date]));
        }

        return Inertia::render('Admin/DataMaster', [
            'invoices' => $query->paginate(10)->withQueryString(),
            'filters' => $request->only(['search', 'start_date', 'end_date']),
            'columns' => DataMasterImporter::COLUMNS,
            'required' => DataMasterImporter::REQUIRED,
        ]);
    }

    public function upload(Request $request, DataMasterImporter $importer)
    {
        $validated = $request->validate([
            'file' => 'required|file|max:5120|mimes:xlsx,csv,txt',
            'periode' => 'required|string|max:20',
            'keterangan' => 'nullable|string|max:255',
        ]);

        $file = $validated['file'];
        $result = $importer->import(
            $file->getRealPath(),
            $file->getClientOriginalExtension(),
            $validated['periode'],
            $validated['keterangan'] ?? null,
            Auth::user()->user_id,
            $file->getClientOriginalName(),
        );

        return redirect()->route('data-master.index')->with('import_result', $result + ['file' => $file->getClientOriginalName()]);
    }

    public function template()
    {
        $path = tempnam(sys_get_temp_dir(), 'tpl');
        $writer = new Writer;
        $writer->openToFile($path);
        $writer->addRow(Row::fromValues(DataMasterImporter::COLUMNS));
        $writer->addRow(Row::fromValues([
            '100000000999', 'PT Contoh Sejahtera', '0000099/P1/DEMO/2026', '2500009999', 'Desember 2026',
            now()->startOfMonth()->toDateString(), 1500000, now()->addDays(14)->toDateString(), 'unpaid',
            'Jl. Contoh No. 1, Palembang', 'Budi Contoh', '081200000000',
        ]));
        $writer->close();

        return response()->download($path, 'template-data-master.xlsx')->deleteFileAfterSend();
    }
}
