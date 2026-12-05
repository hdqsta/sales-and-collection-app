import React, { useState } from "react";
import { Head, useForm, router } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, Field, AgingBadge, Badge, Pagination, EmptyState, Button, Modal,
    inputClass, thClass, tdClass, useFlashAlert,
} from "@/Components/UI";

// Sama dengan validasi MonitoringController::storeFollowUp
const PROGRESS = ["verifikasi_user", "verifikasi_pembayaran", "mapping_cash_in", "surat_peringatan", "surat_hutang", "isolir", "deaktivasi", "pullout"];
const AGING_OPTIONS = [["lancar", "Lancar"], ["0", "Aging 0"], ["1", "Aging 1"], ["2", "Aging 2"], ["3", "Aging 3"], ["4", "Aging 4"]];
const emptyFollowUp = { invoice_id: "", status_progress: "", catatan: "", target_cash_in: "" };

export default function Monitoring({ invoices, filters }) {
    const { t, lang } = useLanguage();
    useFlashAlert();
    const [selected, setSelected] = useState(null);
    const [history, setHistory] = useState(null);

    const { data, setData, get } = useForm({
        search: filters.search || "",
        aging_filter: filters.aging_filter || "all",
        start_date: filters.start_date || "",
        end_date: filters.end_date || "",
    });

    const form = useForm(emptyFollowUp);
    const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, zona lokal
    const needsTarget = !["deaktivasi", "pullout"].includes(form.data.status_progress);

    const handleSearch = (e) => {
        e.preventDefault();
        get("/sales/monitoring", { preserveState: true });
    };

    const handleReset = () => router.get("/sales/monitoring", {}, { preserveScroll: true });

    const openFollowUp = (invoice) => {
        form.clearErrors();
        form.setData({ ...emptyFollowUp, invoice_id: invoice.invoice_id });
        setSelected(invoice);
    };

    const closeFollowUp = () => {
        setSelected(null);
        form.reset();
    };

    const submitFollowUp = (e) => {
        e.preventDefault();
        form.post("/sales/follow-up", { preserveScroll: true, onSuccess: closeFollowUp });
    };

    const date = (d) => new Date(d).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB");
    const dateTime = (d) => new Date(d).toLocaleString(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
    const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);
    // Follow-up dari pembuatan surat menyimpan jenis surat sebagai status (peringatan, dst.)
    const progressLabel = (s) => t(`progress_${s}`) === `progress_${s}` ? t(`letter_${s}`) : t(`progress_${s}`);

    const customerSummary = (inv) => (
        <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="mb-3 flex items-start justify-between gap-4">
                <p className="font-bold text-slate-900">{inv.customer?.nama_pelanggan}</p>
                <AgingBadge category={inv.aging_category} />
            </div>
            <dl className="grid grid-cols-3 gap-4 text-xs">
                <div><dt className="font-semibold text-slate-400">{t("customer_id")}</dt><dd className="text-slate-700">{inv.customer?.customer_id}</dd></div>
                <div><dt className="font-semibold text-slate-400">{t("contract_no")}</dt><dd className="text-slate-700">{inv.customer?.nomor_kontrak || "-"}</dd></div>
                <div><dt className="font-semibold text-slate-400">{t("total_bill")}</dt><dd className="font-bold text-slate-900">{rupiah(inv.total_tagihan)}</dd></div>
            </dl>
        </div>
    );

    return (
        <SidebarLayout>
            <Head title={t("monitoring")} />
            <PageHeader title={t("monitoring")} subtitle={t("monitoring_sales_sub")} />

            <Card>
                <form onSubmit={handleSearch} className="grid grid-cols-1 items-end gap-3 border-b border-slate-100 p-4 md:grid-cols-12">
                    <Field label={t("invoice_period")} className="md:col-span-4">
                        <div className="flex items-center gap-2">
                            <input type="date" aria-label={t("start_date")} value={data.start_date} onChange={(e) => setData("start_date", e.target.value)} className={inputClass} />
                            <span className="text-sm text-slate-400">{t("to")}</span>
                            <input type="date" aria-label={t("end_date")} value={data.end_date} onChange={(e) => setData("end_date", e.target.value)} className={inputClass} />
                        </div>
                    </Field>
                    <Field label={t("aging")} htmlFor="aging_filter" className="md:col-span-3">
                        <select id="aging_filter" value={data.aging_filter} onChange={(e) => setData("aging_filter", e.target.value)} className={inputClass}>
                            <option value="all">{t("all_aging")}</option>
                            {AGING_OPTIONS.map(([value, key]) => (
                                <option key={value} value={value}>{t(key)}</option>
                            ))}
                        </select>
                    </Field>
                    <Field label={t("search")} htmlFor="search" className="md:col-span-3">
                        <input id="search" type="search" value={data.search} onChange={(e) => setData("search", e.target.value)} placeholder={t("search_customer_short")} className={inputClass} />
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
                                <th className={thClass}>{t("customer")}</th>
                                <th className={`${thClass} text-right`}>{t("bill_amount")}</th>
                                <th className={thClass}>{t("aging")}</th>
                                <th className={thClass}>{t("due_date")}</th>
                                <th className={`${thClass} text-right`}>{t("follow_up")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {invoices.data.map((inv) => (
                                <tr key={inv.invoice_id} className="hover:bg-slate-50">
                                    <td className={`${tdClass} font-semibold`}>{inv.invoice_id}</td>
                                    <td className={tdClass}>
                                        <p className="font-bold text-slate-900">{inv.customer?.nama_pelanggan}</p>
                                        <p className="text-xs text-slate-400">{inv.customer?.customer_id}</p>
                                    </td>
                                    <td className={`${tdClass} text-right font-semibold`}>{rupiah(inv.total_tagihan)}</td>
                                    <td className={tdClass}>
                                        <AgingBadge category={inv.aging_category} />
                                        {inv.days_overdue > 0 && typeof inv.aging_category === "number" && (
                                            <p className="mt-1 text-[11px] text-slate-400">{t("n_days_overdue", { n: inv.days_overdue })}</p>
                                        )}
                                    </td>
                                    <td className={tdClass}>{date(inv.tanggal_jatuh_tempo)}</td>
                                    <td className={`${tdClass} text-right`}>
                                        <div className="flex justify-end gap-2">
                                            {["Lunas", "Ditolak"].includes(inv.aging_category) ? (
                                                <span className="text-xs font-semibold text-slate-400">{t("done")}</span>
                                            ) : inv.follow_ups?.length > 0 ? (
                                                <Badge tone="green">{t("followed_up")}</Badge>
                                            ) : (
                                                <Button size="sm" onClick={() => openFollowUp(inv)}>{t("follow_up")}</Button>
                                            )}
                                            <Button size="sm" variant="secondary" onClick={() => setHistory(inv)}>{t("history")}</Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {invoices.data.length === 0 && <EmptyState>{t("no_data")}</EmptyState>}
                </div>
                <Pagination links={invoices.links} />
            </Card>

            <Modal
                open={selected !== null}
                onClose={closeFollowUp}
                title={t("follow_up")}
                footer={
                    <>
                        <Button variant="secondary" onClick={closeFollowUp}>{t("cancel")}</Button>
                        <Button type="submit" form="follow-up-form" disabled={form.processing}>
                            {form.processing ? t("saving") : t("save")}
                        </Button>
                    </>
                }
            >
                {selected && (
                    <>
                        {customerSummary(selected)}
                        <form id="follow-up-form" onSubmit={submitFollowUp} className="space-y-4">
                            <Field label={t("progress_status")} htmlFor="status_progress" error={form.errors.status_progress}>
                                <select id="status_progress" className={inputClass} value={form.data.status_progress} onChange={(e) => form.setData("status_progress", e.target.value)}>
                                    <option value="" disabled>{t("choose_status")}</option>
                                    {PROGRESS.map((p) => (
                                        <option key={p} value={p}>{t(`progress_${p}`)}</option>
                                    ))}
                                </select>
                            </Field>
                            {needsTarget && (
                                <Field label={t("target_cash_in")} htmlFor="target_cash_in" error={form.errors.target_cash_in}>
                                    <input id="target_cash_in" type="date" min={today} required className={inputClass} value={form.data.target_cash_in} onChange={(e) => form.setData("target_cash_in", e.target.value)} />
                                </Field>
                            )}
                            <Field label={t("notes")} htmlFor="catatan" error={form.errors.catatan}>
                                <textarea id="catatan" rows="4" className={inputClass} placeholder={t("follow_up_notes_ph")} value={form.data.catatan} onChange={(e) => form.setData("catatan", e.target.value)} />
                            </Field>
                        </form>
                    </>
                )}
            </Modal>

            <Modal
                open={history !== null}
                onClose={() => setHistory(null)}
                title={t("follow_up_history")}
                footer={<Button variant="secondary" onClick={() => setHistory(null)}>{t("close")}</Button>}
            >
                {history && (
                    <>
                        {customerSummary(history)}
                        <div className="space-y-3">
                            {history.follow_ups?.length > 0 ? (
                                history.follow_ups.map((fu) => (
                                    <div key={fu.follow_up_id} className="rounded-xl border border-slate-100 bg-white p-4">
                                        <div className="mb-2 flex items-start justify-between gap-4">
                                            <Badge tone="blue">{progressLabel(fu.status_progress)}</Badge>
                                            <span className="text-xs text-slate-400">{dateTime(fu.created_at)}</span>
                                        </div>
                                        <p className="text-sm text-slate-700">{fu.catatan}</p>
                                        {fu.target_cash_in && (
                                            <p className="mt-2 text-xs text-slate-500">{t("target_cash_in")}: <strong>{date(fu.target_cash_in)}</strong></p>
                                        )}
                                        <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                                            {t("by")}: <strong className="text-slate-700">{fu.sales_staff?.nama_lengkap || "-"}</strong>
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <EmptyState>{t("no_follow_up_history")}</EmptyState>
                            )}
                        </div>
                    </>
                )}
            </Modal>
        </SidebarLayout>
    );
}
