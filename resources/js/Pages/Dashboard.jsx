import SidebarLayout from "@/Layouts/SidebarLayout";
import { Head } from "@inertiajs/react";
import { useLanguage } from "@/Contexts/LanguageContext";
import { PageHeader, StatCard } from "@/Components/UI";

export default function Dashboard({ auth, statistik }) {
    const { lang, t } = useLanguage();

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(value);
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const calculateDaysLeft = (dueDateStr) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(dueDateStr);
        dueDate.setHours(0, 0, 0, 0);
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    return (
        <SidebarLayout>
            <Head title={t("dashboard")} />

            <PageHeader
                title={`${t("welcome_back")}, ${auth.user.nama_lengkap || auth.user.name}`}
                subtitle={`${t("logged_in_as")} ${t(`role_${auth.user.role}`)}`}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <StatCard
                    label={t("active_invoices")}
                    value={`${statistik.tagihan_aktif} ${t("invoices").toLowerCase()}`}
                    hint={t("under_active_invoices")}
                    tone="blue"
                />
                <StatCard
                    label={t("need_follow_up")}
                    value={`${statistik.perlu_follow_up} ${t("customers").toLowerCase()}`}
                    hint={statistik.perlu_follow_up > 0 ? t("under_need_followup") : t("no_followup_history")}
                    tone={statistik.perlu_follow_up > 0 ? "amber" : "slate"}
                />
                <StatCard
                    label={t("collection_rate")}
                    value={`${statistik.persentase_tercapai}%`}
                    tone="green"
                    hint={
                        <span className="mt-1 block h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={statistik.persentase_tercapai} aria-valuemin="0" aria-valuemax="100" aria-label={t("collection_rate")}>
                            <span className="block h-2 rounded-full bg-emerald-500" style={{ width: `${statistik.persentase_tercapai}%` }} />
                        </span>
                    }
                />
            </div>

            {/* DETAILED DATA ANALYTICS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                {/* Panel 1: Recent Follow-up Actions */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-50 mb-4">
                        <div>
                            <h3 className="text-base font-bold text-slate-900">
                                {t("recent_activity")}
                            </h3>
                            <p className="text-xs text-slate-400 font-medium mt-0.5">
                                {t("recent_activity_sub")}
                            </p>
                        </div>
                        <div className="h-8 w-8 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
                            <svg className="h-4 w-4 text-slate-400" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>

                    <div className="flex-1 space-y-4">
                        {statistik.recent_activities && statistik.recent_activities.length > 0 ? (
                            statistik.recent_activities.map((act, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-100/50 hover:bg-slate-100/50 transition-colors"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center flex-shrink-0">
                                        {(act.sales_staff?.nama_lengkap || act.sales_staff?.name || "SS").substring(0, 2).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs font-bold text-slate-800 truncate">
                                                {act.invoice?.customer?.nama_pelanggan || "-"}
                                            </p>
                                            <span className="text-[10px] font-semibold text-slate-400 flex-shrink-0">
                                                {formatDate(act.created_at)}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                                            {act.catatan}
                                        </p>
                                        <div className="flex items-center gap-1.5 mt-2">
                                            <span className="text-xs text-slate-400">
                                                {t("staff")}:
                                            </span>
                                            <span className="text-[10px] font-bold text-slate-600">
                                                {act.sales_staff?.nama_lengkap || act.sales_staff?.name || "-"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center py-12 text-center">
                                <div className="h-12 w-12 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 mb-3">
                                    <svg className="h-6 w-6 text-slate-300" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                                <p className="text-sm font-bold text-slate-400 italic">
                                    {t("no_recent_activity")}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Panel 2: Upcoming Due Invoices */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-50 mb-4">
                        <div>
                            <h3 className="text-base font-bold text-slate-900">
                                {t("upcoming_due")}
                            </h3>
                            <p className="text-xs text-slate-400 font-medium mt-0.5">
                                {t("upcoming_due_sub")}
                            </p>
                        </div>
                        <div className="h-8 w-8 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
                            <svg className="h-4 w-4 text-slate-400" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                    </div>

                    <div className="flex-1 overflow-x-auto">
                        {statistik.upcoming_due_invoices && statistik.upcoming_due_invoices.length > 0 ? (
                            <table className="min-w-full divide-y divide-slate-100">
                                <thead>
                                    <tr className="text-xs font-semibold text-slate-500 text-left">
                                        <th className="pb-3">{t("customer")}</th>
                                        <th className="pb-3">{t("amount")}</th>
                                        <th className="pb-3">{t("due_date")}</th>
                                        <th className="pb-3 text-right">{t("progress")}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {statistik.upcoming_due_invoices.map((inv, index) => {
                                        const daysLeft = calculateDaysLeft(inv.tanggal_jatuh_tempo);
                                        return (
                                            <tr key={index} className="text-xs hover:bg-slate-50">
                                                <td className="py-3 pr-2 font-bold text-slate-800 max-w-[120px] truncate">
                                                    {inv.customer?.nama_pelanggan || "-"}
                                                </td>
                                                <td className="py-3 font-semibold text-slate-700">
                                                    {formatCurrency(inv.total_tagihan)}
                                                </td>
                                                <td className="py-3 text-slate-500 font-medium">
                                                    {formatDate(inv.tanggal_jatuh_tempo)}
                                                </td>
                                                <td className="py-3 text-right">
                                                    {daysLeft > 0 ? (
                                                        <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                                                            {daysLeft} {t("days_remaining")}
                                                        </span>
                                                    ) : daysLeft < 0 ? (
                                                        <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-100">
                                                            {Math.abs(daysLeft)} {t("days_overdue")}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-100">
                                                            {t("today")}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center py-12 text-center">
                                <div className="h-12 w-12 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 mb-3">
                                    <svg className="h-6 w-6 text-slate-300" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <p className="text-sm font-bold text-slate-400 italic">
                                    {t("no_upcoming_due")}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </SidebarLayout>
    );
}
