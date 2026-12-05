import React, { useRef, useState } from "react";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const now = new Date();
const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);
const tanggal = (d) => (d ? new Date(d).toLocaleDateString("id-ID") : "-");

const agingBadge = (aging) => {
    if (aging === "Lunas") return "bg-gray-100 text-gray-600";
    if (aging === "Lancar") return "bg-green-100 text-green-700";
    if (aging >= 3) return "bg-red-100 text-red-700";
    if (aging >= 1) return "bg-amber-100 text-amber-700";
    return "bg-blue-100 text-blue-700";
};

export default function DataMaster({ invoices, filters, columns, required }) {
    const { auth, flash } = usePage().props;
    const result = flash?.import_result;
    const fileInput = useRef(null);
    const [dragging, setDragging] = useState(false);

    const form = useForm({
        file: null,
        periode: `${BULAN[now.getMonth()]} ${now.getFullYear()}`,
        keterangan: "",
    });

    const search = useForm({
        search: filters.search || "",
        start_date: filters.start_date || "",
        end_date: filters.end_date || "",
    });

    const pickFile = (file) => file && form.setData("file", file);

    const submit = (e) => {
        e.preventDefault();
        form.post("/data-master/upload", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset("file", "keterangan");
                if (fileInput.current) fileInput.current.value = "";
            },
        });
    };

    const applyFilter = (e) => {
        e.preventDefault();
        router.get("/data-master", search.data, { preserveState: true });
    };

    const inputClass = "w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-900 focus:border-blue-900";

    return (
        <SidebarLayout>
            <Head title="Data Master" />

            <div className="max-w-7xl mx-auto p-6 space-y-6">
                <h1 className="text-2xl font-bold text-blue-900">Data Master</h1>

                {/* Form upload */}
                <form onSubmit={submit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Tanggal Upload</label>
                            <input className={`${inputClass} bg-gray-50`} value={now.toLocaleDateString("id-ID")} disabled />
                        </div>
                        <div>
                            <label htmlFor="periode" className="block text-sm font-semibold text-gray-700 mb-1">Periode</label>
                            <input id="periode" className={inputClass} value={form.data.periode} onChange={(e) => form.setData("periode", e.target.value)} maxLength={20} required />
                            {form.errors.periode && <p className="text-red-500 text-xs mt-1">{form.errors.periode}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Upload By</label>
                            <input className={`${inputClass} bg-gray-50`} value={auth.user?.name || "-"} disabled />
                        </div>
                        <div>
                            <label htmlFor="keterangan" className="block text-sm font-semibold text-gray-700 mb-1">Keterangan</label>
                            <input id="keterangan" className={inputClass} placeholder="Opsional keterangan..." value={form.data.keterangan} onChange={(e) => form.setData("keterangan", e.target.value)} maxLength={255} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-700">Upload Data Pelanggan</span>
                        <a href="/data-master/template" className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-lg">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Download Template
                        </a>
                    </div>

                    <label
                        htmlFor="file"
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files[0]); }}
                        className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl py-10 cursor-pointer transition ${dragging ? "border-blue-900 bg-blue-50" : "border-gray-300 hover:bg-gray-50"}`}
                    >
                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <span className="text-sm text-gray-600">
                            {form.data.file ? <strong>{form.data.file.name}</strong> : "Drag & drop file di sini atau klik untuk memilih"}
                        </span>
                        <span className="text-xs text-gray-400">Format: Excel (.xlsx) atau CSV, maks. 5 MB</span>
                        <input id="file" ref={fileInput} type="file" accept=".xlsx,.csv" className="sr-only" onChange={(e) => pickFile(e.target.files[0])} />
                    </label>
                    {form.errors.file && <p className="text-red-500 text-xs">{form.errors.file}</p>}

                    <p className="text-xs text-gray-500">
                        Kolom: {columns.map((c, i) => (
                            <span key={c}>
                                {required.includes(c) ? <strong>{c}*</strong> : c}
                                {i < columns.length - 1 ? ", " : ""}
                            </span>
                        ))}. Baris dengan ID invoice yang sudah ada akan diperbarui.
                    </p>

                    <div className="flex justify-end">
                        <button type="submit" disabled={!form.data.file || form.processing} className="bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold text-sm px-6 py-2.5 rounded-lg">
                            {form.processing ? "Mengunggah..." : "Upload"}
                        </button>
                    </div>
                </form>

                {/* Hasil import */}
                {result && (
                    <div role="status" className={`rounded-xl border p-5 ${result.errors.length ? "bg-amber-50 border-amber-200" : "bg-green-50 border-green-200"}`}>
                        <p className="font-semibold text-gray-800">
                            {result.file}: {result.created} data baru, {result.updated} data diperbarui
                            {result.errors.length > 0 && `, ${result.errors.length} baris dilewati`}.
                        </p>
                        {result.errors.length > 0 && (
                            <ul className="mt-3 space-y-1 text-sm text-amber-900 max-h-60 overflow-y-auto">
                                {result.errors.map((err, i) => (
                                    <li key={i}><strong>Baris {err.row}:</strong> {err.message}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                {/* Tabel data */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={applyFilter} className="flex flex-wrap items-end gap-3 p-4 border-b border-gray-100">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tanggal Upload</label>
                            <div className="flex items-center gap-2">
                                <input type="date" aria-label="Tanggal upload dari" className="border border-gray-300 rounded-lg text-sm px-2 py-1.5" value={search.data.start_date} onChange={(e) => search.setData("start_date", e.target.value)} />
                                <span>-</span>
                                <input type="date" aria-label="Tanggal upload sampai" className="border border-gray-300 rounded-lg text-sm px-2 py-1.5" value={search.data.end_date} onChange={(e) => search.setData("end_date", e.target.value)} />
                            </div>
                        </div>
                        <div className="flex-1 min-w-48">
                            <label htmlFor="cari" className="block text-xs font-bold text-gray-500 uppercase mb-1">Cari</label>
                            <input id="cari" className="w-full border border-gray-300 rounded-lg text-sm px-3 py-1.5" placeholder="ID pelanggan, nama, atau ID invoice..." value={search.data.search} onChange={(e) => search.setData("search", e.target.value)} />
                        </div>
                        <button type="submit" className="bg-blue-900 text-white text-sm font-semibold px-5 py-2 rounded-lg">Cari Data</button>
                    </form>

                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                                <tr>
                                    {["ID Pelanggan", "Nama Pelanggan", "ID Invoice", "Total Tagihan", "Jatuh Tempo", "Aging", "Upload Date"].map((h) => (
                                        <th key={h} className="px-5 py-3 font-bold">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {invoices.data.length ? invoices.data.map((inv) => (
                                    <tr key={inv.invoice_id} className="hover:bg-blue-50">
                                        <td className="px-5 py-3 text-gray-600">{inv.customer_id}</td>
                                        <td className="px-5 py-3 font-semibold text-gray-800">{inv.customer?.nama_pelanggan || "-"}</td>
                                        <td className="px-5 py-3 text-gray-600">{inv.invoice_id}</td>
                                        <td className="px-5 py-3">{rupiah(inv.total_tagihan)}</td>
                                        <td className="px-5 py-3">{tanggal(inv.tanggal_jatuh_tempo)}</td>
                                        <td className="px-5 py-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${agingBadge(inv.aging_category)}`}>
                                                {typeof inv.aging_category === "number" ? `Aging ${inv.aging_category}` : inv.aging_category}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-gray-600">{tanggal(inv.master_data?.tanggal_upload)}</td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="7" className="px-5 py-10 text-center text-gray-500">Belum ada data.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex items-center justify-between p-4 text-sm text-gray-500">
                        <span>Menampilkan {invoices.from || 0} - {invoices.to || 0} dari {invoices.total} data</span>
                        <div className="flex gap-1">
                            {invoices.links.map((link, key) =>
                                link.url === null ? (
                                    <span key={key} className="px-3 py-1.5 text-gray-400 border border-gray-200 rounded-md" dangerouslySetInnerHTML={{ __html: link.label }} />
                                ) : (
                                    <Link key={key} href={link.url} preserveScroll className={`px-3 py-1.5 border rounded-md ${link.active ? "bg-blue-900 text-white border-blue-900" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`} dangerouslySetInnerHTML={{ __html: link.label }} />
                                )
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </SidebarLayout>
    );
}
