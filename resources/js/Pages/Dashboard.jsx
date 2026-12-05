import SidebarLayout from "@/Layouts/SidebarLayout";
import { Head, Link } from "@inertiajs/react";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, StatCard, AgingBadge, EmptyState,
    buttonClass, thClass, tdClass,
} from "@/Components/UI";

// Per role: ke mana tombol tiap baris dan "lihat semua" membawa pengguna.
const QUEUE = {
    sales_staff: { action: "follow_up", href: (id) => `/sales/monitoring?search=${id}`, all: "/sales/monitoring" },
    collection_staff: { action: "create_letter", href: (id) => `/sales/monitoring?search=${id}`, all: "/sales/monitoring?aging_filter=all" },
    administrator: { action: "check_payment", href: (id) => `/cash-in?search=${id}`, all: "/cash-in?status=unpaid" },
};

export default function Dashboard({ auth, statistik, queue }) {
    const { lang, t } = useLanguage();
    const role = auth.user.role;
    const cfg = QUEUE[role] ?? QUEUE.administrator;

    const rupiah = (n) => "Rp " + new Intl.NumberFormat("id-ID").format(n);
    const date = (d) =>
        new Date(d).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

    // Kenapa baris ini ada di antrian, dalam satu frasa.
    const reason = (item) => {
        if (role === "administrator" && item.target_cash_in) return t("queue_reason_target", { date: date(item.target_cash_in) });
        if (item.days_overdue > 0) return t("n_days_overdue", { n: item.days_overdue });
        return t("queue_reason_due", { date: date(item.tanggal_jatuh_tempo) });
    };

    return (
        <SidebarLayout>
            <Head title={t("dashboard")} />
            <PageHeader
                title={t(`queue_title_${role}`)}
                subtitle={`${t("welcome_back")}, ${auth.user.nama_lengkap || auth.user.name}. ${t(`queue_sub_${role}`)}`}
            />

            <Card className="mb-6">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <p className="text-sm text-slate-500">
                        <strong className="text-2xl font-black text-slate-900">{queue.total}</strong>{" "}
                        {t("n_invoices_waiting")}
                    </p>
                    {queue.total > queue.items.length && (
                        <Link href={cfg.all} className={buttonClass("secondary", "sm")}>
                            {t("see_all")}
                        </Link>
                    )}
                </div>
                {queue.items.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className={thClass}>{t("customer")}</th>
                                    <th className={thClass}>{t("invoice_id")}</th>
                                    <th className={`${thClass} text-right`}>{t("amount")}</th>
                                    <th className={thClass}>{t("aging")}</th>
                                    <th className={thClass}>{t("why")}</th>
                                    <th className={`${thClass} text-right`}>{t("action")}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {queue.items.map((item) => (
                                    <tr key={item.invoice_id} className="hover:bg-slate-50">
                                        <td className={tdClass}>
                                            <p className="font-bold text-slate-900">{item.nama_pelanggan || "-"}</p>
                                            <p className="text-xs text-slate-400">{item.customer_id}</p>
                                        </td>
                                        <td className={tdClass}>{item.invoice_id}</td>
                                        <td className={`${tdClass} whitespace-nowrap text-right font-semibold`}>{rupiah(item.total_tagihan)}</td>
                                        <td className={tdClass}><AgingBadge category={item.aging_category} /></td>
                                        <td className={`${tdClass} text-slate-500`}>{reason(item)}</td>
                                        <td className={`${tdClass} text-right`}>
                                            <Link href={cfg.href(item.invoice_id)} className={buttonClass("primary", "sm")}>
                                                {t(cfg.action)}
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState>{t("queue_empty")}</EmptyState>
                )}
            </Card>

            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                <StatCard label={t("active_invoices")} value={`${statistik.tagihan_aktif} ${t("invoices").toLowerCase()}`} hint={t("under_active_invoices")} tone="blue" />
                <StatCard
                    label={t("need_follow_up")}
                    value={`${statistik.perlu_follow_up} ${t("invoices").toLowerCase()}`}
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

            <Card className="p-6">
                <h2 className="text-base font-bold text-slate-900">{t("recent_activity")}</h2>
                <p className="mb-4 text-sm text-slate-500">{t("recent_activity_sub")}</p>
                {statistik.recent_activities?.length > 0 ? (
                    <ul className="divide-y divide-slate-100">
                        {statistik.recent_activities.map((act) => (
                            <li key={act.follow_up_id} className="flex flex-col gap-1 py-3 md:flex-row md:items-baseline md:gap-6">
                                <span className="w-28 flex-shrink-0 text-xs text-slate-400">{date(act.created_at)}</span>
                                <span className="w-48 flex-shrink-0 text-sm font-bold text-slate-900">{act.invoice?.customer?.nama_pelanggan || "-"}</span>
                                <span className="flex-1 text-sm text-slate-600">{act.catatan}</span>
                                <span className="text-xs text-slate-400">{act.sales_staff?.nama_lengkap || "-"}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <EmptyState>{t("no_recent_activity")}</EmptyState>
                )}
            </Card>
        </SidebarLayout>
    );
}
