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
                <StatCard label={t("total_users")} value={stats.total_users} tone="blue" />
                <StatCard label={t("total_customers")} value={stats.total_customers} tone="green" />
                <StatCard label={t("collection_letters")} value={stats.collection_letters} tone="amber" />
                <StatCard label={t("cash_in_this_month")} value={`Rp ${cashIn}`} tone="purple" />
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
