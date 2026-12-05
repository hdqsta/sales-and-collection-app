import React from "react";
import { Head, useForm, router } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, Field, Badge, Pagination, EmptyState, Button,
    inputClass, thClass, tdClass,
} from "@/Components/UI";

const PROGRESS = ["verifikasi_user", "verifikasi_pembayaran", "mapping_cash_in", "surat_peringatan", "surat_hutang", "isolir", "deaktivasi", "pullout"];
const tone = (s) =>
    ["verifikasi_user", "verifikasi_pembayaran"].includes(s) ? "green"
        : ["mapping_cash_in", "konfirmasi_outstanding"].includes(s) ? "blue"
        : ["surat_peringatan", "peringatan"].includes(s) ? "amber"
        : ["surat_hutang", "isolir", "deaktivasi", "pullout"].includes(s) ? "red"
        : "slate";

export default function Telecollection({ telecollections, filters }) {
    const { t, lang } = useLanguage();
    const { data, setData } = useForm({
        search: filters.search || "",
        tipe_surat: filters.tipe_surat || "all",
        start_date: filters.start_date || "",
        end_date: filters.end_date || "",
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get("/sales/telecollection", data, { preserveState: true });
    };

    const handleReset = () => router.get("/sales/telecollection");

    const date = (d) => new Date(d).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
    const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n || 0);
    const label = (s) => (t(`progress_${s}`) === `progress_${s}` ? t(`letter_${s}`) : t(`progress_${s}`));

    return (
        <SidebarLayout>
            <Head title={t("telecollection")} />
            <PageHeader title={t("telecollection")} subtitle={t("telecollection_sub")} />

            <Card>
                <form onSubmit={handleSearch} className="grid grid-cols-1 items-end gap-3 border-b border-slate-100 p-4 md:grid-cols-12">
                    <Field label={t("follow_up_date")} className="md:col-span-4">
                        <div className="flex items-center gap-2">
                            <input type="date" aria-label={t("start_date")} className={inputClass} value={data.start_date} onChange={(e) => setData("start_date", e.target.value)} />
                            <span className="text-sm text-slate-400">{t("to")}</span>
                            <input type="date" aria-label={t("end_date")} className={inputClass} value={data.end_date} onChange={(e) => setData("end_date", e.target.value)} />
                        </div>
                    </Field>
                    <Field label={t("progress_status")} htmlFor="tipe_surat" className="md:col-span-3">
                        <select id="tipe_surat" value={data.tipe_surat} onChange={(e) => setData("tipe_surat", e.target.value)} className={inputClass}>
                            <option value="all">{t("all_status")}</option>
                            {PROGRESS.map((p) => (
                                <option key={p} value={p}>{t(`progress_${p}`)}</option>
                            ))}
                        </select>
                    </Field>
                    <Field label={t("search")} htmlFor="search" className="md:col-span-3">
                        <input id="search" type="search" placeholder={t("search_invoice")} className={inputClass} value={data.search} onChange={(e) => setData("search", e.target.value)} />
                    </Field>
                    <div className="flex gap-2 md:col-span-2">
                        <Button type="submit" className="flex-1">{t("search")}</Button>
                        <Button variant="secondary" onClick={handleReset} title={t("reset_filter")} aria-label={t("reset_filter")}>
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </Button>
                    </div>
                </form>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className={thClass}>{t("invoice_id")}</th>
                                <th className={thClass}>{t("customer_name")}</th>
                                <th className={thClass}>{t("progress_status")}</th>
                                <th className={thClass}>{t("notes")}</th>
                                <th className={`${thClass} text-right`}>{t("bill_amount")}</th>
                                <th className={thClass}>{t("target_cash_in")}</th>
                                <th className={thClass}>{t("updated")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {telecollections.data.map((item) => (
                                <tr key={item.follow_up_id} className="align-top hover:bg-slate-50">
                                    <td className={`${tdClass} font-semibold`}>{item.invoice_id}</td>
                                    <td className={`${tdClass} font-bold text-slate-900`}>{item.invoice?.customer?.nama_pelanggan || "-"}</td>
                                    <td className={tdClass}><Badge tone={tone(item.status_progress)}>{label(item.status_progress)}</Badge></td>
                                    <td className={`${tdClass} max-w-xs text-slate-600`}>{item.catatan || "-"}</td>
                                    <td className={`${tdClass} whitespace-nowrap text-right`}>{rupiah(item.invoice?.total_tagihan)}</td>
                                    <td className={`${tdClass} whitespace-nowrap`}>{item.target_cash_in ? date(item.target_cash_in) : "-"}</td>
                                    <td className={`${tdClass} text-slate-500`}>
                                        {date(item.created_at)}
                                        <p className="text-xs text-slate-400">{item.sales_staff?.nama_lengkap || "-"}</p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {telecollections.data.length === 0 && <EmptyState>{t("no_data")}</EmptyState>}
                </div>
                <Pagination links={telecollections.links} />
            </Card>
        </SidebarLayout>
    );
}
