import React, { useEffect } from "react";
import { Link, usePage } from "@inertiajs/react";
import Swal from "sweetalert2";
import { useLanguage } from "@/Contexts/LanguageContext";

// Satu gaya untuk semua halaman; acuan visual = Dashboard.

export const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition disabled:bg-slate-50 disabled:text-slate-500";

export const labelClass =
    "block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5";

export const thClass =
    "px-6 py-3.5 text-left text-[11px] font-black uppercase tracking-wider text-slate-500";

export const tdClass = "px-6 py-4 text-sm text-slate-700";

export function Field({ label, htmlFor, error, hint, className = "", children }) {
    return (
        <div className={className}>
            {label && (
                <label htmlFor={htmlFor} className={labelClass}>
                    {label}
                </label>
            )}
            {children}
            {error ? (
                <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>
            ) : (
                hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>
            )}
        </div>
    );
}

export function PageHeader({ title, subtitle, actions }) {
    return (
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900">
                    {title}
                </h1>
                {subtitle && (
                    <p className="mt-1 text-sm font-medium text-slate-500">
                        {subtitle}
                    </p>
                )}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

export function Card({ className = "", children, ...props }) {
    return (
        <div
            className={`rounded-2xl border border-slate-100 bg-white shadow-sm ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

const statTones = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-violet-50 text-violet-600",
    slate: "bg-slate-50 text-slate-500",
};

// icon = atribut "d" path SVG 24x24 (heroicons outline).
export function StatCard({ label, value, hint, icon, tone = "blue" }) {
    return (
        <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {label}
                </span>
                {icon && (
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${statTones[tone]}`}>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={icon} />
                        </svg>
                    </div>
                )}
            </div>
            <p className="text-3xl font-black leading-none text-slate-900">{value}</p>
            {hint && <p className="mt-2 text-xs font-semibold text-slate-400">{hint}</p>}
        </Card>
    );
}

const buttonVariants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    secondary:
        "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
    ghost: "text-slate-600 hover:bg-slate-100",
};

const buttonSizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
};

export function buttonClass(variant = "primary", size = "md") {
    return `inline-flex items-center justify-center gap-2 rounded-xl font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${buttonVariants[variant]} ${buttonSizes[size]}`;
}

export function Button({ variant, size, className = "", type = "button", ...props }) {
    return (
        <button
            type={type}
            className={`${buttonClass(variant, size)} ${className}`}
            {...props}
        />
    );
}

const badgeTones = {
    slate: "bg-slate-100 text-slate-600 border-slate-200",
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    red: "bg-red-50 text-red-700 border-red-100",
    darkred: "bg-red-100 text-red-900 border-red-200",
    purple: "bg-violet-50 text-violet-700 border-violet-100",
};

// Tampilkan flash success/error dari controller sebagai SweetAlert.
export function useFlashAlert() {
    const { flash } = usePage().props;
    const { t } = useLanguage();
    useEffect(() => {
        if (flash?.success) {
            Swal.fire({ icon: "success", title: t("success"), text: flash.success, timer: 2000, showConfirmButton: false });
        } else if (flash?.error) {
            Swal.fire({ icon: "error", title: t("failed"), text: flash.error });
        }
    }, [flash]);
}

export function Badge({ tone = "slate", children }) {
    return (
        <span
            className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeTones[tone]}`}
        >
            {children}
        </span>
    );
}

// Invoice::aging_category: 0..4 (angka), atau "Lancar" / "Lunas" / "Ditolak" / "N/A".
const agingTones = {
    Lancar: "green",
    Lunas: "green",
    "Aging 0": "blue",
    "Aging 1": "amber",
    "Aging 2": "orange",
    "Aging 3": "red",
    "Aging 4": "darkred",
    Ditolak: "slate",
};

export function AgingBadge({ category }) {
    const { t } = useLanguage();
    const key = typeof category === "number" ? `Aging ${category}` : category;
    return <Badge tone={agingTones[key] || "slate"}>{t(key)}</Badge>;
}

export function EmptyState({ children }) {
    return (
        <div className="py-12 text-center text-sm font-semibold text-slate-400">
            {children}
        </div>
    );
}

export function Pagination({ links }) {
    const { t } = useLanguage();
    if (!links || links.length <= 3) return null;

    const label = (link, i) => {
        if (i === 0) return "‹ " + t("prev");
        if (i === links.length - 1) return t("next") + " ›";
        return link.label;
    };

    return (
        <nav className="flex flex-wrap justify-end gap-1 border-t border-slate-100 px-6 py-4">
            {links.map((link, i) =>
                link.url ? (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                            link.active
                                ? "bg-blue-600 text-white"
                                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        {label(link, i)}
                    </Link>
                ) : (
                    <span
                        key={i}
                        className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-300"
                    >
                        {label(link, i)}
                    </span>
                )
            )}
        </nav>
    );
}

export function Modal({ open, onClose, title, children, footer, maxWidth = "max-w-2xl" }) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl bg-white shadow-xl`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h3 className="text-base font-black text-slate-900">{title}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div className="overflow-y-auto px-6 py-5">{children}</div>
                {footer && (
                    <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
