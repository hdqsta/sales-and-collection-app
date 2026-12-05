import React, { useRef, useState } from "react";
import { Head, router, useForm, usePage } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, Field, AgingBadge, Pagination, EmptyState, Button,
    buttonClass, inputClass, thClass, tdClass,
} from "@/Components/UI";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const now = new Date();
const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);

export default function DataMaster({ invoices, filters, columns, required }) {
    const { auth, flash } = usePage().props;
    const { t, lang } = useLanguage();
    const result = flash?.import_result;
    const fileInput = useRef(null);
    const [dragging, setDragging] = useState(false);
    const tanggal = (d) => (d ? new Date(d).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB") : "-");

    const form = useForm({
        file: null,
        // Periode disimpan dalam format laporan (bahasa Indonesia), apa pun bahasa UI.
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

    return (
        <SidebarLayout>
            <Head title={t("data_master")} />
            <PageHeader
                title={t("data_master")}
                subtitle={t("data_master_sub")}
                actions={
                    <a href="/data-master/template" className={buttonClass("secondary")}>
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        {t("download_template")}
                    </a>
                }
            />

            <Card className="mb-6 p-6">
                <form onSubmit={submit} className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field label={t("upload_date")}>
                            <input className={inputClass} value={tanggal(now)} disabled />
                        </Field>
                        <Field label={t("period")} htmlFor="periode" error={form.errors.periode}>
                            <input id="periode" className={inputClass} value={form.data.periode} onChange={(e) => form.setData("periode", e.target.value)} maxLength={20} required />
                        </Field>
                        <Field label={t("uploaded_by")}>
                            <input className={inputClass} value={auth.user?.name || "-"} disabled />
                        </Field>
                        <Field label={t("description")} htmlFor="keterangan" error={form.errors.keterangan}>
                            <input id="keterangan" className={inputClass} placeholder={t("optional")} value={form.data.keterangan} onChange={(e) => form.setData("keterangan", e.target.value)} maxLength={255} />
                        </Field>
                    </div>

                    <label
                        htmlFor="file"
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files[0]); }}
                        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed py-10 transition ${dragging ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}
                    >
                        <svg className="h-10 w-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <span className="text-sm text-slate-600">
                            {form.data.file ? <strong>{form.data.file.name}</strong> : t("drop_file")}
                        </span>
                        <span className="text-xs text-slate-400">{t("file_format_hint")}</span>
                        <input id="file" ref={fileInput} type="file" accept=".xlsx,.csv" className="sr-only" onChange={(e) => pickFile(e.target.files[0])} />
                    </label>
                    {form.errors.file && <p className="text-xs font-semibold text-red-600">{form.errors.file}</p>}

                    <p className="text-xs text-slate-500">
                        {t("columns")}:{" "}
                        {columns.map((c, i) => (
                            <span key={c}>
                                {required.includes(c) ? <strong>{c}*</strong> : c}
                                {i < columns.length - 1 ? ", " : ""}
                            </span>
                        ))}
                        . {t("upload_update_hint")}
                    </p>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={!form.data.file || form.processing}>
                            {form.processing ? t("uploading") : t("upload")}
                        </Button>
                    </div>
                </form>
            </Card>

            {result && (
                <div role="status" className={`mb-6 rounded-2xl border p-5 ${result.errors.length ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
                    <p className="font-semibold text-slate-800">
                        {t("import_summary", { file: result.file, created: result.created, updated: result.updated })}
                        {result.errors.length > 0 && " " + t("import_skipped", { n: result.errors.length })}
                    </p>
                    {result.errors.length > 0 && (
                        <ul className="mt-3 max-h-60 space-y-1 overflow-y-auto text-sm text-amber-900">
                            {result.errors.map((err, i) => (
                                <li key={i}>
                                    <strong>{t("row_n", { n: err.row })}:</strong> {err.message}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            <Card>
                <form onSubmit={applyFilter} className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4">
                    <Field label={t("upload_date")}>
                        <div className="flex items-center gap-2">
                            <input type="date" aria-label={t("start_date")} className={inputClass} value={search.data.start_date} onChange={(e) => search.setData("start_date", e.target.value)} />
                            <span className="text-sm text-slate-400">{t("to")}</span>
                            <input type="date" aria-label={t("end_date")} className={inputClass} value={search.data.end_date} onChange={(e) => search.setData("end_date", e.target.value)} />
                        </div>
                    </Field>
                    <Field label={t("search")} htmlFor="cari" className="min-w-48 flex-1">
                        <input id="cari" type="search" className={inputClass} placeholder={t("search_master")} value={search.data.search} onChange={(e) => search.setData("search", e.target.value)} />
                    </Field>
                    <Button type="submit">{t("search")}</Button>
                </form>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className={thClass}>{t("customer_id")}</th>
                                <th className={thClass}>{t("customer_name")}</th>
                                <th className={thClass}>{t("invoice_id")}</th>
                                <th className={`${thClass} text-right`}>{t("total_bill")}</th>
                                <th className={thClass}>{t("due_date")}</th>
                                <th className={thClass}>{t("aging")}</th>
                                <th className={thClass}>{t("upload_date")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {invoices.data.map((inv) => (
                                <tr key={inv.invoice_id} className="hover:bg-slate-50">
                                    <td className={`${tdClass} text-slate-500`}>{inv.customer_id}</td>
                                    <td className={`${tdClass} font-bold text-slate-900`}>{inv.customer?.nama_pelanggan || "-"}</td>
                                    <td className={tdClass}>{inv.invoice_id}</td>
                                    <td className={`${tdClass} text-right`}>{rupiah(inv.total_tagihan)}</td>
                                    <td className={tdClass}>{tanggal(inv.tanggal_jatuh_tempo)}</td>
                                    <td className={tdClass}><AgingBadge category={inv.aging_category} /></td>
                                    <td className={`${tdClass} text-slate-500`}>{tanggal(inv.master_data?.tanggal_upload)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {invoices.data.length === 0 && <EmptyState>{t("no_data")}</EmptyState>}
                </div>
                <Pagination links={invoices.links} />
            </Card>
        </SidebarLayout>
    );
}
