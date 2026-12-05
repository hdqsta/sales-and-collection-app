import React from "react";
import { Head, useForm } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, Field, Badge, Pagination, EmptyState, Button,
    buttonClass, inputClass, thClass, tdClass,
} from "@/Components/UI";

// Sama dengan CollectionLetter::TYPES
const LETTER_TYPES = ["peringatan", "konfirmasi_outstanding", "surat_hutang"];
const typeTone = { peringatan: "amber", konfirmasi_outstanding: "blue", surat_hutang: "red" };

export default function LetterIndex({ letters, filters }) {
    const { t, lang } = useLanguage();
    const { data, setData, get } = useForm({
        search: filters.search || "",
        tipe_surat: filters.tipe_surat || "all",
        start_date: filters.start_date || "",
        end_date: filters.end_date || "",
    });

    const handleSearch = (e) => {
        e.preventDefault();
        get("/collection/letters", { preserveState: true });
    };

    const date = (d) => new Date(d).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB");
    const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);

    return (
        <SidebarLayout>
            <Head title={t("collection_letters")} />
            <PageHeader title={t("collection_letters")} subtitle={t("letters_sub")} />

            <Card>
                <form onSubmit={handleSearch} className="grid grid-cols-1 items-end gap-3 border-b border-slate-100 p-4 md:grid-cols-12">
                    <Field label={t("period")} className="md:col-span-4">
                        <div className="flex items-center gap-2">
                            <input type="date" aria-label={t("start_date")} value={data.start_date} onChange={(e) => setData("start_date", e.target.value)} className={inputClass} />
                            <span className="text-sm text-slate-400">{t("to")}</span>
                            <input type="date" aria-label={t("end_date")} value={data.end_date} onChange={(e) => setData("end_date", e.target.value)} className={inputClass} />
                        </div>
                    </Field>
                    <Field label={t("letter_type")} htmlFor="tipe_surat" className="md:col-span-3">
                        <select id="tipe_surat" value={data.tipe_surat} onChange={(e) => setData("tipe_surat", e.target.value)} className={inputClass}>
                            <option value="all">{t("all_letters")}</option>
                            {LETTER_TYPES.map((type) => (
                                <option key={type} value={type}>{t(`letter_${type}`)}</option>
                            ))}
                        </select>
                    </Field>
                    <Field label={t("search")} htmlFor="search" className="md:col-span-3">
                        <input id="search" type="search" value={data.search} onChange={(e) => setData("search", e.target.value)} placeholder={t("search_letter")} className={inputClass} />
                    </Field>
                    <Button type="submit" className="md:col-span-2">{t("search")}</Button>
                </form>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className={thClass}>{t("letter_no")}</th>
                                <th className={thClass}>{t("customer_name")}</th>
                                <th className={thClass}>{t("letter_type")}</th>
                                <th className={`${thClass} text-right`}>{t("bill_amount")}</th>
                                <th className={thClass}>{t("due_date")}</th>
                                <th className={thClass}>{t("created_at")}</th>
                                <th className={`${thClass} text-right`}>{t("action")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {letters.data.map((letter) => (
                                <tr key={letter.letter_id} className="hover:bg-slate-50">
                                    <td className={`${tdClass} font-semibold`}>{letter.no_surat}</td>
                                    <td className={tdClass}>
                                        <p className="font-bold text-slate-900">{letter.invoice?.customer?.nama_pelanggan || "-"}</p>
                                        <p className="text-xs text-slate-400">{letter.invoice?.customer?.customer_id}</p>
                                    </td>
                                    <td className={tdClass}>
                                        <Badge tone={typeTone[letter.tipe_surat]}>{t(`letter_${letter.tipe_surat}`)}</Badge>
                                    </td>
                                    <td className={`${tdClass} text-right font-semibold`}>{rupiah(letter.nilai_tagihan)}</td>
                                    <td className={tdClass}>{date(letter.tanggal_jatuh_tempo)}</td>
                                    <td className={`${tdClass} text-slate-500`}>{date(letter.created_at)}</td>
                                    <td className={`${tdClass} text-right`}>
                                        <div className="flex justify-end gap-2">
                                            <a href={`/collection/letters/${letter.letter_id}/print`} target="_blank" rel="noopener" className={buttonClass("secondary", "sm")} aria-label={`${t("view")} ${letter.no_surat}`}>
                                                {t("view")}
                                            </a>
                                            <a href={`/collection/letters/${letter.letter_id}/print?print=1`} target="_blank" rel="noopener" className={buttonClass("primary", "sm")} aria-label={`${t("print")} ${letter.no_surat}`}>
                                                {t("print")}
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {letters.data.length === 0 && <EmptyState>{t("no_letters")}</EmptyState>}
                </div>
                <Pagination links={letters.links} />
            </Card>
        </SidebarLayout>
    );
}
