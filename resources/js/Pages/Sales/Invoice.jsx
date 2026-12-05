import React from "react";
import { Head, useForm, router } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, Field, Badge, Pagination, EmptyState, Button,
    buttonClass, inputClass, thClass, tdClass,
} from "@/Components/UI";

const statusTone = { paid: "green", rejected: "red", unpaid: "amber", partial: "blue" };
const statusKey = { paid: "confirmed", rejected: "rejected", unpaid: "pending", partial: "partial" };

export default function Invoice({ invoices, filters }) {
    const { t, lang } = useLanguage();
    const { data, setData } = useForm({
        search: filters.search || "",
        status: filters.status || "all",
        start_date: filters.start_date || "",
        end_date: filters.end_date || "",
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get("/sales/invoice", data, { preserveState: true });
    };

    const handleReset = () => router.get("/sales/invoice");

    const date = (d) => new Date(d).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB");
    const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);
    const printUrl = (id) => `/sales/invoice/${id}/print`;

    return (
        <SidebarLayout>
            <Head title={t("invoice")} />
            <PageHeader title={t("invoice")} subtitle={t("invoice_sub")} />

            <Card>
                <form onSubmit={handleSearch} className="grid grid-cols-1 items-end gap-3 border-b border-slate-100 p-4 md:grid-cols-12">
                    <Field label={t("invoice_period")} className="md:col-span-4">
                        <div className="flex items-center gap-2">
                            <input type="date" aria-label={t("start_date")} className={inputClass} value={data.start_date} onChange={(e) => setData("start_date", e.target.value)} />
                            <span className="text-sm text-slate-400">{t("to")}</span>
                            <input type="date" aria-label={t("end_date")} className={inputClass} value={data.end_date} onChange={(e) => setData("end_date", e.target.value)} />
                        </div>
                    </Field>
                    <Field label={t("payment_status")} htmlFor="status" className="md:col-span-3">
                        <select id="status" value={data.status} onChange={(e) => setData("status", e.target.value)} className={inputClass}>
                            <option value="all">{t("all_status")}</option>
                            <option value="unpaid">{t("pending")}</option>
                            <option value="paid">{t("confirmed")}</option>
                            <option value="rejected">{t("rejected")}</option>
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
                                <th className={thClass}>{t("customer")}</th>
                                <th className={thClass}>{t("invoice_date")}</th>
                                <th className={`${thClass} text-right`}>{t("amount")}</th>
                                <th className={thClass}>{t("target_cash_in")}</th>
                                <th className={thClass}>{t("status")}</th>
                                <th className={`${thClass} text-right`}>{t("action")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {invoices.data.map((inv) => (
                                <tr key={inv.invoice_id} className="hover:bg-slate-50">
                                    <td className={`${tdClass} font-semibold`}>{inv.invoice_id}</td>
                                    <td className={tdClass}>
                                        <p className="font-bold text-slate-900">{inv.customer?.nama_pelanggan || "-"}</p>
                                        <p className="text-xs text-slate-400">{inv.customer_id}</p>
                                    </td>
                                    <td className={`${tdClass} text-slate-500`}>{date(inv.tanggal_invoice || inv.created_at)}</td>
                                    <td className={`${tdClass} text-right font-semibold`}>{rupiah(inv.total_tagihan)}</td>
                                    <td className={tdClass}>{inv.latest_follow_up?.target_cash_in ? date(inv.latest_follow_up.target_cash_in) : "-"}</td>
                                    <td className={tdClass}>
                                        <Badge tone={statusTone[inv.status_pembayaran]}>{t(statusKey[inv.status_pembayaran])}</Badge>
                                    </td>
                                    <td className={`${tdClass} text-right`}>
                                        <div className="flex justify-end gap-2">
                                            <a href={printUrl(inv.invoice_id)} target="_blank" rel="noopener" className={buttonClass("secondary", "sm")} aria-label={`${t("view")} ${inv.invoice_id}`}>
                                                {t("view")}
                                            </a>
                                            <a href={`${printUrl(inv.invoice_id)}?print=1`} target="_blank" rel="noopener" className={buttonClass("primary", "sm")} aria-label={`${t("print")} ${inv.invoice_id}`}>
                                                {t("print")}
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {invoices.data.length === 0 && <EmptyState>{t("no_invoices")}</EmptyState>}
                </div>
                <Pagination links={invoices.links} />
            </Card>
        </SidebarLayout>
    );
}
