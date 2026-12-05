import React, { useState } from "react";
import { Head, useForm, router } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import { PageHeader, Card, Pagination, EmptyState, Button, inputClass } from "@/Components/UI";

function Detail({ label, value, wide = false }) {
    return (
        <div className={wide ? "md:col-span-3" : ""}>
            <p className="mb-1 text-sm text-slate-500">{label}</p>
            <p className="text-sm font-medium text-slate-800">{value || "-"}</p>
        </div>
    );
}

export default function CustomerIndex({ customers, filters }) {
    const { t } = useLanguage();
    const [expandedId, setExpandedId] = useState(null);
    const { data, setData } = useForm({ search: filters.search || "" });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get("/customer-info", data, { preserveState: true });
    };

    return (
        <SidebarLayout>
            <Head title={t("customer_info")} />
            <PageHeader title={t("customer_info")} subtitle={t("customer_info_sub")} />

            <Card className="mb-4">
                <form onSubmit={handleSearch} className="flex flex-col gap-3 p-4 md:flex-row">
                    <input
                        type="search"
                        aria-label={t("search_customer")}
                        placeholder={t("search_customer")}
                        className={`${inputClass} md:max-w-md`}
                        value={data.search}
                        onChange={(e) => setData("search", e.target.value)}
                    />
                    <Button type="submit">{t("search")}</Button>
                </form>
            </Card>

            <div className="space-y-3">
                {customers.data.map((cust) => {
                    const open = expandedId === cust.customer_id;
                    return (
                        <Card key={cust.customer_id} className="overflow-hidden">
                            <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => setExpandedId(open ? null : cust.customer_id)}
                                className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-500"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{cust.nama_pelanggan}</p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {cust.customer_id}
                                            {cust.nomor_kontrak && <span className="ml-3">{t("contract_no")} {cust.nomor_kontrak}</span>}
                                        </p>
                                    </div>
                                </div>
                                <svg className={`h-5 w-5 text-slate-400 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {open && (
                                <div className="grid grid-cols-1 gap-x-8 gap-y-5 border-t border-slate-100 bg-slate-50 px-6 py-5 md:grid-cols-3">
                                    <Detail label={t("customer_id")} value={cust.customer_id} />
                                    <Detail label={t("contract_no")} value={cust.nomor_kontrak} />
                                    <Detail label={t("phone")} value={cust.no_telepon} />
                                    <Detail label={t("address")} value={cust.alamat} wide />
                                    <Detail label={t("email")} value={cust.email} />
                                    <Detail label={t("pic_name")} value={cust.pic_name} />
                                    <Detail label={t("pic_phone")} value={cust.pic_phone} />
                                </div>
                            )}
                        </Card>
                    );
                })}
                {customers.data.length === 0 && (
                    <Card>
                        <EmptyState>{t("no_customers")}</EmptyState>
                    </Card>
                )}
            </div>

            {customers.links?.length > 3 && (
                <Card className="mt-4">
                    <Pagination links={customers.links} />
                </Card>
            )}
        </SidebarLayout>
    );
}
