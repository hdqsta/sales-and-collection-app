import React from "react";
import { Head, usePage } from "@inertiajs/react";
import { useLanguage } from "@/Contexts/LanguageContext";

// Kerangka halaman tamu: Login, Lupa Password, Reset Password.
export default function AuthLayout({ title, heading, subtitle, children }) {
    const { t, lang, setLang } = useLanguage();
    const { flash } = usePage().props;

    return (
        <div className="flex min-h-screen bg-white font-sans antialiased">
            <Head title={title} />

            <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-shell p-12 text-white lg:flex">
                <div className="flex items-center gap-3">
                    <img src="/images/pln-kuning.png" alt="" className="h-11 w-11 rounded-lg" />
                    <span className="text-sm font-semibold text-slate-300">PLN Icon Plus, SBU Regional Sumbagsel</span>
                </div>
                <div className="max-w-md">
                    <h1 className="text-4xl font-black leading-tight tracking-tight">{t("auth_tagline")}</h1>
                    <p className="mt-4 text-base text-slate-300">{t("auth_blurb")}</p>
                </div>
                <p className="text-xs text-slate-500">{t("auth_demo_note")}</p>
            </aside>

            <main className="flex w-full flex-col px-6 py-8 sm:px-12 lg:w-1/2 lg:px-20">
                <div className="flex justify-end">
                    <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold" role="group" aria-label={t("language")}>
                        {["id", "en"].map((code) => (
                            <button
                                key={code}
                                type="button"
                                onClick={() => setLang(code)}
                                aria-pressed={lang === code}
                                className={`rounded-lg px-3 py-1.5 transition-colors active:bg-slate-200 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 ${lang === code ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                            >
                                {code.toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
                    <img src="/images/pln-icon-logo.png" alt="PLN Icon Plus" className="mb-10 h-12 w-auto self-start" />
                    <h2 className="text-2xl font-black tracking-tight text-slate-900">{heading}</h2>
                    {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}

                    {flash?.success && (
                        <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                            {flash.success}
                        </div>
                    )}

                    <div className="mt-8">{children}</div>
                </div>
            </main>
        </div>
    );
}
