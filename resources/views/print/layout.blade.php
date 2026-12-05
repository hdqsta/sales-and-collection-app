<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title')</title>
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
        .logo { height: 46px; }
        .muted { color: #6b7280; }
        table.lines { width: 100%; border-collapse: collapse; }
        table.lines td { padding: 3px 0; }
        table.lines td.num { text-align: right; white-space: nowrap; }
        table.lines tr.total td { border-top: 1px solid #9ca3af; font-weight: 700; padding-top: 6px; }
        ol { margin: 4px 0; padding-left: 16px; }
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
        @yield('styles')
    </style>
</head>
<body>
    <div class="toolbar">
        <a class="btn-back" href="@yield('back')">&larr; Kembali</a>
        <button class="btn-print" onclick="window.print()">Cetak / Simpan PDF</button>
    </div>

    <main class="sheet">
        <div class="demo" aria-hidden="true">DOKUMEN DEMO</div>
        <div class="band"></div>

        @yield('content')

        <div class="demo-note">
            Dokumen demo dari aplikasi portofolio Sales &amp; Collection. Seluruh data, nomor rekening, dan penanda tangan bersifat fiktif dan bukan dokumen resmi.
        </div>

        <div class="footer">
            <span><strong>PLN Icon Plus</strong> &middot; SBU Regional Sumatera Bagian Selatan</span>
            <span class="muted">Dicetak {{ now()->locale('id')->translatedFormat('d F Y') }}</span>
        </div>
    </main>

    @if (request()->boolean('print'))
        <script>window.addEventListener('load', () => window.print());</script>
    @endif
</body>
</html>
