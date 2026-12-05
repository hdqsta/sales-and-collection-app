@extends('print.layout')

@php
    $rp = fn ($n) => 'Rp '.number_format($n, 0, ',', '.');
    $tgl = fn ($d) => $d ? \Illuminate\Support\Carbon::parse($d)->locale('id')->translatedFormat('d F Y') : '-';
    $invoice = $letter->invoice;
    $customer = $invoice?->customer;
    $kontrak = $invoice?->masterData?->no_kontrak ?? $customer?->nomor_kontrak ?? '-';
    $aging = is_numeric($letter->aging_category) ? 'Aging '.$letter->aging_category : '-';
@endphp

@section('title', $letter->tipe_label.' '.$letter->no_surat)
@section('back', route('collection.letters.index'))

@section('styles')
    .kop { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #025970; padding-bottom: 8px; }
    .kop .org { text-align: right; font-size: 11px; }
    .kop .org strong { font-size: 13px; color: #025970; }
    .meta { display: flex; justify-content: space-between; margin-top: 14px; }
    .meta table td { padding: 1px 8px 1px 0; vertical-align: top; }
    .to { margin-top: 14px; }
    .body p { margin: 10px 0; text-align: justify; }
    table.detail { width: 100%; border-collapse: collapse; margin: 10px 0; }
    table.detail th, table.detail td { border: 1px solid #9ca3af; padding: 5px 8px; text-align: left; }
    table.detail th { background: #e0f2fe; color: #025970; font-weight: 600; }
    table.detail td.num { text-align: right; }
    .signs { display: flex; justify-content: space-between; margin-top: 24px; }
    .signs > div { width: 45%; }
@endsection

@section('content')
    <div class="kop">
        <img class="logo" src="{{ asset('images/pln-icon-logo.png') }}" alt="PLN Icon Plus">
        <div class="org">
            <strong>PLN Icon Plus</strong><br>
            SBU Regional Sumatera Bagian Selatan<br>
            Divisi Pemasaran dan Penjualan B2B
        </div>
    </div>

    <div class="meta">
        <table>
            <tr><td>Nomor</td><td>: {{ $letter->no_surat }}</td></tr>
            <tr><td>Lampiran</td><td>: -</td></tr>
            <tr><td>Perihal</td><td>: <strong>{{ $letter->tipe_label }}</strong></td></tr>
        </table>
        <div>Palembang, {{ $tgl($letter->tanggal_surat) }}</div>
    </div>

    <div class="to">
        Kepada Yth.<br>
        <strong>{{ $customer?->nama_pelanggan ?? '-' }}</strong><br>
        {{ $customer?->alamat ?? '-' }}<br>
        Up. {{ $customer?->pic_name ?? '-' }}
    </div>

    <div class="body">
        <p>Dengan hormat,</p>

        @switch($letter->tipe_surat)
            @case('peringatan')
                <p>Berdasarkan catatan kami, tagihan layanan atas nama {{ $customer?->nama_pelanggan ?? '-' }} berikut telah melewati tanggal jatuh tempo dan sampai dengan surat ini diterbitkan belum kami terima pelunasannya:</p>
                @break
            @case('konfirmasi_outstanding')
                <p>Bersama surat ini kami sampaikan konfirmasi saldo tagihan (outstanding) atas nama {{ $customer?->nama_pelanggan ?? '-' }} per tanggal {{ $tgl($letter->tanggal_surat) }} dengan rincian sebagai berikut:</p>
                @break
            @case('surat_hutang')
                <p>Yang bertanda tangan di bawah ini, mewakili {{ $customer?->nama_pelanggan ?? '-' }}, dengan ini menyatakan mengakui memiliki kewajiban pembayaran (hutang) kepada PLN Icon Plus dengan rincian sebagai berikut:</p>
                @break
        @endswitch

        <table class="detail">
            <tr><th>No. Invoice</th><th>Periode Tagihan</th><th>No. Kontrak</th><th>Kategori</th><th>Nilai Tagihan</th></tr>
            <tr>
                <td>{{ $letter->invoice_id }}</td>
                <td>{{ $letter->periode_tagihan }}</td>
                <td>{{ $kontrak }}</td>
                <td>{{ $aging }}</td>
                <td class="num"><strong>{{ $rp($letter->nilai_tagihan) }}</strong></td>
            </tr>
        </table>

        @switch($letter->tipe_surat)
            @case('peringatan')
                <p>Kami mohon agar tagihan tersebut dapat dilunasi paling lambat tanggal <strong>{{ $tgl($letter->tanggal_jatuh_tempo) }}</strong>. Apabila hingga batas waktu tersebut pembayaran belum kami terima, dengan berat hati layanan akan kami isolir sementara sesuai ketentuan kontrak berlangganan.</p>
                @break
            @case('konfirmasi_outstanding')
                <p>Mohon kesediaan Bapak/Ibu untuk memeriksa dan mengonfirmasi saldo di atas, serta melakukan pelunasan paling lambat tanggal <strong>{{ $tgl($letter->tanggal_jatuh_tempo) }}</strong>. Apabila terdapat perbedaan data atau pembayaran telah dilakukan, mohon kirimkan bukti pembayaran kepada kami.</p>
                @break
            @case('surat_hutang')
                <p>Kami berjanji akan melunasi kewajiban tersebut paling lambat tanggal <strong>{{ $tgl($letter->tanggal_jatuh_tempo) }}</strong>. Apabila tidak dipenuhi, kami bersedia menerima tindakan sesuai ketentuan kontrak berlangganan, termasuk isolir maupun pemutusan layanan.</p>
                @break
        @endswitch

        <p>Pembayaran dapat dilakukan melalui Virtual Account <strong>Bank Contoh 8800-0000-0000-0000</strong> dengan mencantumkan nama perusahaan dan nomor invoice pada bukti transfer.</p>
        <p>Demikian surat ini kami sampaikan. Atas perhatian dan kerja samanya kami ucapkan terima kasih.</p>
    </div>

    <div class="signs">
        @if ($letter->tipe_surat === 'surat_hutang')
            <div>
                Yang menyatakan,<br>{{ $customer?->nama_pelanggan ?? '-' }}
                <div class="sign"><div class="space"></div></div>
                <strong>({{ $customer?->pic_name ?? 'Nama Penanggung Jawab' }})</strong>
            </div>
        @else
            <div></div>
        @endif
        <div class="sign">
            Hormat kami,<br>PLN Icon Plus SBU Regional Sumbagsel
            <div class="space"></div>
            <strong>(Nama Pejabat)</strong><br>
            <span class="muted">Manager Pendapatan</span>
        </div>
    </div>
@endsection
