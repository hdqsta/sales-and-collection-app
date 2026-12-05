import React from "react";
import { Head } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";
import { useLanguage } from "@/Contexts/LanguageContext";
import { PageHeader, Card, StatCard } from "@/Components/UI";

ChartJS.register(ArcElement, Tooltip, Legend);

const AGING_KEYS = ["Lancar", "Aging 0", "Aging 1", "Aging 2", "Aging 3", "Aging 4"];

export default function AdminMonitoring({ stats }) {
    const { t } = useLanguage();

    const pieData = {
        labels: AGING_KEYS.map((k) => t(k)),
        datasets: [
            {
                label: t("invoices"),
                data: AGING_KEYS.map((k) => stats.aging_distribution[k]),
                backgroundColor: ["#10B981", "#3B82F6", "#EAB308", "#F97316", "#EF4444", "#7F1D1D"],
                borderColor: "#ffffff",
                borderWidth: 2,
            },
        ],
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "right", labels: { usePointStyle: true, boxWidth: 10 } },
        },
    };

    const cashIn = new Intl.NumberFormat("id-ID", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(stats.total_cash_in);

    const followUpRows = [
        { label: t("followed_up"), value: stats.follow_up_status.sudah, cls: "bg-emerald-50 border-emerald-100 text-emerald-800" },
        { label: t("not_followed_up"), value: stats.follow_up_status.belum, cls: "bg-amber-50 border-amber-100 text-amber-800" },
        { label: t("active_invoices"), value: stats.follow_up_status.total, cls: "bg-blue-50 border-blue-100 text-blue-800" },
    ];

    return (
        <SidebarLayout>
            <Head title={t("monitoring")} />
            <PageHeader title={t("monitoring")} subtitle={t("monitoring_admin_sub")} />

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard label={t("total_users")} value={stats.total_users} tone="blue" icon="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                <StatCard label={t("total_customers")} value={stats.total_customers} tone="green" icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                <StatCard label={t("collection_letters")} value={stats.collection_letters} tone="amber" icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                <StatCard label={t("cash_in_this_month")} value={`Rp ${cashIn}`} tone="purple" icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="p-6">
                    <h3 className="mb-4 text-base font-bold text-slate-900">{t("aging_distribution")}</h3>
                    <div className="h-64">
                        <Pie data={pieData} options={pieOptions} />
                    </div>
                </Card>

                <Card className="p-6">
                    <h3 className="mb-4 text-base font-bold text-slate-900">{t("follow_up_status")}</h3>
                    <div className="space-y-3">
                        {followUpRows.map((row) => (
                            <div key={row.label} className={`flex items-center justify-between rounded-xl border p-4 ${row.cls}`}>
                                <span className="font-semibold">{row.label}</span>
                                <span className="text-xl font-black">{row.value}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </SidebarLayout>
    );
}
