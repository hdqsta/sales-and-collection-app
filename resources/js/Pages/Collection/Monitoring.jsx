import React, { useState } from "react";
import { Head, useForm } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, Field, AgingBadge, Pagination, EmptyState, Button, Modal,
    inputClass, thClass, tdClass, useFlashAlert,
} from "@/Components/UI";

const LETTER_TYPES = ["peringatan", "konfirmasi_outstanding", "surat_hutang"];
const AGING_OPTIONS = [["lancar", "Lancar"], ["0", "Aging 0"], ["1", "Aging 1"], ["2", "Aging 2"], ["3", "Aging 3"], ["4", "Aging 4"]];
const emptyLetter = { invoice_id: "", tipe_surat: "", periode_mulai: "", periode_akhir: "", jatuh_tempo_surat: "", catatan: "" };

export default function CollectionMonitoring({ invoices, filters }) {
    const { t, lang } = useLanguage();
    useFlashAlert();
    const [selected, setSelected] = useState(null);

    const { data, setData, get } = useForm({
        search: filters.search || "",
        aging_filter: filters.aging_filter || "all",
        start_date: filters.start_date || "",
        end_date: filters.end_date || "",
    });

    const letter = useForm(emptyLetter);

    const handleSearch = (e) => {
        e.preventDefault();
        get("/sales/monitoring", { preserveState: true });
    };

    const openLetter = (invoice) => {
        letter.clearErrors();
        letter.setData({ ...emptyLetter, invoice_id: invoice.invoice_id });
        setSelected(invoice);
    };

    const closeLetter = () => {
        setSelected(null);
        letter.reset();
    };

    const submitLetter = (e) => {
        e.preventDefault();
        letter.post("/collection/letter", { preserveScroll: true, onSuccess: closeLetter });
    };

    const date = (d) => new Date(d).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB");
    const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);
    const closed = (inv) => inv.aging_category === "Lunas" || inv.aging_category === "Ditolak";

    return (
        <SidebarLayout>
            <Head title={t("monitoring")} />
            <PageHeader title={t("monitoring")} subtitle={t("monitoring_collection_sub")} />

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
                    <Button type="submit" className="md:col-span-2">{t("search")}</Button>
                </form>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className={thClass}>{t("invoice_id")}</th>
                                <th className={thClass}>{t("customer")}</th>
                                <th className={`${thClass} text-right`}>{t("bill_amount")}</th>
                                <th className={thClass}>{t("aging")}</th>
                                <th className={thClass}>{t("invoice_date")}</th>
                                <th className={`${thClass} text-right`}>{t("collection_letters")}</th>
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
                                        {inv.days_overdue > 0 && !closed(inv) && (
                                            <p className="mt-1 text-[11px] text-slate-400">{t("n_days_overdue", { n: inv.days_overdue })}</p>
                                        )}
                                    </td>
                                    <td className={tdClass}>
                                        {date(inv.tanggal_invoice)}
                                        <p className="mt-1 text-[11px] text-slate-400">{t("due")}: {date(inv.tanggal_jatuh_tempo)}</p>
                                    </td>
                                    <td className={`${tdClass} text-right`}>
                                        {closed(inv) ? (
                                            <span className="text-xs font-semibold text-slate-400">{t("done")}</span>
                                        ) : (
                                            <Button size="sm" onClick={() => openLetter(inv)}>{t("create_letter")}</Button>
                                        )}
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
                onClose={closeLetter}
                title={t("create_letter")}
                footer={
                    <>
                        <Button variant="secondary" onClick={closeLetter}>{t("cancel")}</Button>
                        <Button type="submit" form="letter-form" disabled={letter.processing}>
                            {letter.processing ? t("saving") : t("create_letter")}
                        </Button>
                    </>
                }
            >
                {selected && (
                    <>
                        <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                            <div className="mb-3 flex items-start justify-between gap-4">
                                <p className="font-bold text-slate-900">{selected.customer?.nama_pelanggan}</p>
                                <AgingBadge category={selected.aging_category} />
                            </div>
                            <dl className="grid grid-cols-3 gap-4 text-xs">
                                <div><dt className="font-semibold text-slate-400">{t("customer_id")}</dt><dd className="text-slate-700">{selected.customer?.customer_id}</dd></div>
                                <div><dt className="font-semibold text-slate-400">{t("contract_no")}</dt><dd className="text-slate-700">{selected.customer?.nomor_kontrak || "-"}</dd></div>
                                <div><dt className="font-semibold text-slate-400">{t("total_bill")}</dt><dd className="font-bold text-slate-900">{rupiah(selected.total_tagihan)}</dd></div>
                            </dl>
                        </div>

                        <form id="letter-form" onSubmit={submitLetter} className="space-y-4">
                            <Field label={t("letter_type")} htmlFor="tipe_surat" error={letter.errors.tipe_surat}>
                                <select id="tipe_surat" className={inputClass} value={letter.data.tipe_surat} onChange={(e) => letter.setData("tipe_surat", e.target.value)}>
                                    <option value="" disabled>{t("choose_letter_type")}</option>
                                    {LETTER_TYPES.map((type) => (
                                        <option key={type} value={type}>{t(`letter_${type}`)}</option>
                                    ))}
                                </select>
                            </Field>
                            <Field label={t("billing_period")} error={letter.errors.periode_mulai || letter.errors.periode_akhir}>
                                <div className="grid grid-cols-2 gap-3">
                                    <input type="date" aria-label={t("start_date")} className={inputClass} value={letter.data.periode_mulai} onChange={(e) => letter.setData("periode_mulai", e.target.value)} />
                                    <input type="date" aria-label={t("end_date")} className={inputClass} value={letter.data.periode_akhir} onChange={(e) => letter.setData("periode_akhir", e.target.value)} />
                                </div>
                            </Field>
                            <Field label={t("payment_due")} htmlFor="jatuh_tempo_surat" error={letter.errors.jatuh_tempo_surat}>
                                <input id="jatuh_tempo_surat" type="date" className={inputClass} value={letter.data.jatuh_tempo_surat} onChange={(e) => letter.setData("jatuh_tempo_surat", e.target.value)} />
                            </Field>
                            <Field label={t("notes")} htmlFor="catatan" error={letter.errors.catatan}>
                                <textarea id="catatan" rows="3" className={inputClass} placeholder={t("optional")} value={letter.data.catatan} onChange={(e) => letter.setData("catatan", e.target.value)} />
                            </Field>
                        </form>
                    </>
                )}
            </Modal>
        </SidebarLayout>
    );
}
