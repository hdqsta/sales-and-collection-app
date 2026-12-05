@php
    $rp = fn ($n) => number_format($n, 0, ',', '.');
    $tgl = fn ($d) => $d ? \Illuminate\Support\Carbon::parse($d)->locale('id')->translatedFormat('d F Y') : '-';
    $customer = $invoice->customer;
    $master = $invoice->masterData;
    $layanan = $master?->keterangan ?: 'Layanan Internet Corporate';
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Invoice {{ $invoice->invoice_id }}</title>
    <style>
        @page { size: A4; margin: 12mm; }
        * { box-sizing: border-box; }
        body { margin: 0; background: #e5e7eb; font: 12px/1.45 Inter, Arial, sans-serif; color: #1f2937; }
        .sheet { width: 210mm; min-height: 297mm; margin: 24px auto; padding: 14mm; background: #fff; box-shadow: 0 4px 24px rgba(0,0,0,.12); position: relative; }
        .toolbar { width: 210mm; margin: 24px auto 0; display: flex; justify-content: space-between; align-items: center; }
        .toolbar button, .toolbar a { font: 600 13px Inter, Arial, sans-serif; padding: 8px 16px; border-radius: 8px; border: 0; cursor: pointer; text-decoration: none; }
        .btn-print { background: #025970; color: #fff; }
        .btn-back { background: #fff; color: #025970; border: 1px solid #025970 !important; }
        .band { height: 8px; background: linear-gradient(90deg, #025970 70%, #00A2E0 70%); margin: -14mm -14mm 10mm; }
        .head { display: flex; justify-content: space-between; align-items: flex-start; }
        .title { font-size: 26px; font-weight: 700; color: #025970; letter-spacing: .5px; }
        .logo { height: 46px; }
        .muted { color: #6b7280; }
        .grid2 { display: grid; grid-template-columns: 1fr 1.15fr; gap: 16px; margin-top: 10px; }
        .infobox { border: 1px solid #025970; padding: 8px 10px; }
        .infobox table td { padding: 2px 0; vertical-align: top; }
        .infobox table td:first-child { width: 45%; color: #4b5563; }
        .boxes { display: grid; grid-template-columns: repeat(5, 1fr); border: 1px solid #00A2E0; margin-top: 14px; text-align: center; }
        .boxes div { padding: 8px 4px; border-right: 1px solid #00A2E0; }
        .boxes div:last-child { border-right: 0; }
        .boxes small { display: block; color: #025970; font-weight: 600; }
        .boxes i { display: block; color: #9ca3af; font-size: 10px; }
        .boxes b { display: block; margin-top: 4px; font-size: 13px; }
        .bar { background: #00A2E0; color: #fff; font-weight: 600; padding: 5px 10px; margin-top: 12px; }
        .summary { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 8px; }
        table.lines { width: 100%; border-collapse: collapse; }
        table.lines td { padding: 3px 0; }
        table.lines td.num { text-align: right; white-space: nowrap; }
        table.lines tr.total td { border-top: 1px solid #9ca3af; font-weight: 700; padding-top: 6px; }
        .section { font-weight: 600; padding-top: 6px !important; }
        ol { margin: 4px 0; padding-left: 16px; }
        .sign { margin-top: 18px; }
        .sign .space { height: 56px; }
        .demo { position: absolute; top: 45%; left: 50%; transform: translate(-50%, -50%) rotate(-24deg); font-size: 64px; font-weight: 800; color: rgba(220, 38, 38, .08); white-space: nowrap; pointer-events: none; }
        .demo-note { margin-top: 18px; border: 1px dashed #dc2626; color: #b91c1c; padding: 6px 10px; font-size: 11px; }
        .footer { margin-top: 18px; padding-top: 8px; border-top: 2px solid #00A2E0; display: flex; justify-content: space-between; font-size: 11px; }
        @media print {
            body { background: #fff; }
            .toolbar { display: none; }
            .sheet { margin: 0; width: auto; min-height: auto; padding: 0; box-shadow: none; }
            .band { margin: 0 0 8mm; }
            * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
    </style>
</head>
<body>
    <div class="toolbar">
        <a class="btn-back" href="{{ route('sales.invoice') }}">&larr; Kembali</a>
        <button class="btn-print" onclick="window.print()">Cetak / Simpan PDF</button>
    </div>

    <main class="sheet">
        <div class="demo" aria-hidden="true">DOKUMEN DEMO</div>
        <div class="band"></div>

        <div class="head">
            <div>
                <div class="title">INVOICE</div>
                <div class="muted">Periode Tagihan / Billing Period: {{ $invoice->periode_tagihan }}</div>
            </div>
            <img class="logo" src="{{ asset('images/pln-icon-logo.png') }}" alt="PLN Icon Plus">
        </div>

        <div class="grid2">
            <div>
                <strong>{{ strtoupper($customer?->nama_pelanggan ?? '-') }}</strong><br>
                <span>{{ $customer?->alamat ?? '-' }}</span>
                <p style="margin:10px 0 0">Up. {{ $customer?->pic_name ?? '-' }} / {{ $customer?->pic_phone ?? '-' }}</p>
            </div>
            <div class="infobox">
                <table>
                    <tr><td>ID Pelanggan / Customer ID</td><td>{{ $invoice->customer_id }}</td></tr>
                    <tr><td>Nama Account / Account Name</td><td>{{ $customer?->nama_pelanggan ?? '-' }}</td></tr>
                    <tr><td>Layanan / Service</td><td>{{ $layanan }}</td></tr>
                    <tr><td>No. Kontrak / Contract No</td><td>{{ $master?->no_kontrak ?? $customer?->nomor_kontrak ?? '-' }}</td></tr>
                    <tr><td>Akhir Kontrak / Contract End</td><td>{{ $tgl($master?->tanggal_berakhir_kontrak) }}</td></tr>
                </table>
            </div>
        </div>

        <div class="boxes">
            <div><small>Nomor Invoice</small><i>Invoice Number</i><b>{{ $invoice->invoice_id }}</b></div>
            <div><small>Tanggal Tagihan</small><i>Invoice Date</i><b>{{ $tgl($invoice->tanggal_invoice) }}</b></div>
            <div><small>Total Tagihan</small><i>Total Bill</i><b>Rp {{ $rp($rincian['total']) }}</b></div>
            <div><small>Jatuh Tempo</small><i>Due Date</i><b>{{ $tgl($invoice->tanggal_jatuh_tempo) }}</b></div>
            <div><small>Target Cash-in</small><i>Expected Payment</i><b>{{ $tgl($invoice->latestFollowUp?->target_cash_in) }}</b></div>
        </div>

        <div class="bar">Ringkasan Tagihan / Invoice Summary</div>

        <div class="summary">
            <div>
                <table class="lines">
                    <tr><td class="section" colspan="2">A. Biaya Awal / Initial Fee</td></tr>
                    <tr><td>&nbsp;&nbsp;1. Registrasi / Registration</td><td class="num">0</td></tr>
                    <tr><td class="section" colspan="2">B. Biaya Layanan / Service Charges</td></tr>
                    <tr><td>&nbsp;&nbsp;1. {{ $layanan }}</td><td class="num">{{ $rp($rincian['harga_jual']) }}</td></tr>
                    <tr><td class="section">Harga Jual</td><td class="num">{{ $rp($rincian['harga_jual']) }}</td></tr>
                    <tr><td>DPP Nilai Lain (11/12 x harga jual)</td><td class="num">{{ $rp($rincian['dpp']) }}</td></tr>
                    <tr><td>PPN (12% x DPP Nilai Lain)</td><td class="num">{{ $rp($rincian['ppn']) }}</td></tr>
                    <tr><td>Materai</td><td class="num">{{ $rp($rincian['materai']) }}</td></tr>
                    <tr class="total"><td>Total</td><td class="num">Rp {{ $rp($rincian['total']) }}</td></tr>
                </table>
                <p style="margin-top:12px"><strong>Terbilang / In Words</strong><br># {{ $terbilang }} #</p>
            </div>
            <div>
                <strong>Informasi Pembayaran / Payment Information</strong>
                <ol>
                    <li>Pembayaran melalui Virtual Account: <strong>Bank Contoh 8800-0000-0000-0000</strong> a.n. {{ $customer?->nama_pelanggan ?? '-' }}.</li>
                    <li>Cantumkan nama perusahaan dan nomor invoice pada bukti transfer.</li>
                    <li>Jika pelunasan belum diterima hingga jatuh tempo, layanan dapat diisolir sementara dan dikenakan denda sesuai kontrak.</li>
                </ol>

                <div class="sign">
                    <span class="muted">Disetujui oleh / Approved By,</span>
                    <div class="space"></div>
                    <strong>(Nama Pejabat)</strong><br>
                    <span class="muted">Manager Pendapatan</span>
                </div>
            </div>
        </div>

        <div class="demo-note">
            Dokumen demo dari aplikasi portofolio Sales &amp; Collection. Seluruh data, nomor rekening, dan penanda tangan bersifat fiktif dan bukan tagihan resmi.
        </div>

        <div class="footer">
            <span><strong>PLN Icon Plus</strong> &middot; SBU Regional Sumatera Bagian Selatan</span>
            <span class="muted">Dicetak {{ $tgl(now()) }}</span>
        </div>
    </main>
    @if (request()->boolean('print'))
        <script>window.addEventListener('load', () => window.print());</script>
    @endif
</body>
</html>
