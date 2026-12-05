import React from "react";
import { Head, useForm, router } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import Swal from "sweetalert2";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, StatCard, Badge, Pagination, EmptyState, Button,
    inputClass, thClass, tdClass, useFlashAlert,
} from "@/Components/UI";

const statusTone = { paid: "green", rejected: "red", unpaid: "amber", partial: "blue" };
const statusKey = { paid: "confirmed", rejected: "rejected", unpaid: "pending", partial: "partial" };

const compact = (n) => "Rp " + new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);

// Admin/CashIn (isAdmin: filter status + konfirmasi/tolak) dan Sales/CashIn (lihat saja).
export default function CashInPage({ invoices, filters, stats, isAdmin = false }) {
    const { t, lang } = useLanguage();
    useFlashAlert();

    const { data, setData } = useForm({
        search: filters.search || "",
        status: filters.status || "all",
    });

    const applyFilters = (e) => {
        e?.preventDefault();
        router.get("/cash-in", isAdmin ? data : { search: data.search }, { preserveState: true });
    };

    const act = (invoiceId, action) => {
        const confirm = action === "confirm";
        Swal.fire({
            title: t(confirm ? "confirm_payment_q" : "reject_payment_q"),
            text: t(confirm ? "confirm_payment_text" : "reject_payment_text", { id: invoiceId }),
            icon: confirm ? "question" : "warning",
            showCancelButton: true,
            confirmButtonColor: confirm ? "#059669" : "#dc2626",
            confirmButtonText: t(confirm ? "confirm" : "reject"),
            cancelButtonText: t("cancel"),
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(`/cash-in/${invoiceId}/${action}`, {}, { preserveScroll: true });
            }
        });
    };

    const formatDate = (value) =>
        new Date(value).toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
            day: "numeric", month: "short", year: "numeric",
        });

    return (
        <SidebarLayout>
            <Head title={t("cash_in")} />
            <PageHeader title={t("cash_in")} subtitle={t(isAdmin ? "cash_in_admin_sub" : "cash_in_sub")} />

            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                <StatCard label={t("total_bill")} value={compact(stats.total_cash_in)}
                    hint={t("n_invoices", { n: stats.pending_count + stats.confirmed_count })} tone="blue"
                    icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                <StatCard label={t("pending")} value={compact(stats.pending_amount)}
                    hint={t("n_invoices", { n: stats.pending_count })} tone="amber"
                    icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                <StatCard label={t("confirmed")} value={compact(stats.confirmed_amount)}
                    hint={t("n_invoices", { n: stats.confirmed_count })} tone="green"
                    icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </div>

            <Card>
                <form onSubmit={applyFilters} className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row">
                    <input
                        type="search"
                        aria-label={t("search_invoice")}
                        placeholder={t("search_invoice")}
                        className={`${inputClass} md:w-80`}
                        value={data.search}
                        onChange={(e) => setData("search", e.target.value)}
                    />
                    {isAdmin && (
                        <select
                            aria-label={t("status")}
                            className={`${inputClass} md:w-48`}
                            value={data.status}
                            onChange={(e) => setData("status", e.target.value)}
                        >
                            <option value="all">{t("all_status")}</option>
                            <option value="unpaid">{t("pending")}</option>
                            <option value="paid">{t("confirmed")}</option>
                            <option value="rejected">{t("rejected")}</option>
                        </select>
                    )}
                    <Button type="submit">{t("search")}</Button>
                </form>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className={thClass}>{t("invoice_date")}</th>
                                <th className={thClass}>{t("invoice_id")}</th>
                                <th className={thClass}>{t("customer_name")}</th>
                                <th className={`${thClass} text-right`}>{t("amount")}</th>
                                <th className={thClass}>{t("status")}</th>
                                {isAdmin && <th className={`${thClass} text-right`}>{t("action")}</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {invoices.data.map((inv) => (
                                <tr key={inv.invoice_id} className="hover:bg-slate-50">
                                    <td className={`${tdClass} text-slate-500`}>{formatDate(inv.tanggal_invoice || inv.created_at)}</td>
                                    <td className={`${tdClass} font-bold text-slate-900`}>{inv.invoice_id}</td>
                                    <td className={tdClass}>{inv.customer?.nama_pelanggan || "-"}</td>
                                    <td className={`${tdClass} text-right font-bold text-slate-900`}>{rupiah(inv.total_tagihan)}</td>
                                    <td className={tdClass}>
                                        <Badge tone={statusTone[inv.status_pembayaran]}>{t(statusKey[inv.status_pembayaran])}</Badge>
                                    </td>
                                    {isAdmin && (
                                        <td className={`${tdClass} text-right`}>
                                            {inv.status_pembayaran === "unpaid" ? (
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" variant="success" onClick={() => act(inv.invoice_id, "confirm")}>
                                                        {t("confirm")}
                                                    </Button>
                                                    <Button size="sm" variant="secondary" className="text-red-600" onClick={() => act(inv.invoice_id, "reject")}>
                                                        {t("reject")}
                                                    </Button>
                                                </div>
                                            ) : (
                                                <span className="text-slate-300">—</span>
                                            )}
                                        </td>
                                    )}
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
