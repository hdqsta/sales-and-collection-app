import React from "react";
import { Link, usePage } from "@inertiajs/react";
import { useLanguage } from "@/Contexts/LanguageContext";

export default function SidebarLayout({ children }) {
    const { url, props } = usePage();
    const { auth } = props;
    const { lang, setLang, t } = useLanguage();

    const user = auth.user;
    const userRole = user.role; // 'administrator', 'sales_staff', 'collection_staff'

    // Translate Menu Names Helper
    const getMenuName = (name) => {
        switch (name) {
            case "Dashboard":
                return t("dashboard");
            case "User Management":
                return t("user_management");
            case "Monitoring":
                return t("monitoring");
            case "Cash-in":
                return t("cash_in");
            case "Customer Info":
                return t("customer_info");
            case "Data Master":
                return t("data_master");
            case "Collection Letter":
                return t("collection_letters");
            case "Invoice":
                return t("invoice");
            case "Tellecollection":
            case "Telecollection":
                return t("telecollection");
            default:
                return name;
        }
    };

    // 2. Definisikan Menu berdasarkan Role
    let menus = [];

    if (userRole === "administrator") {
        menus = [
            {
                name: "Dashboard",
                route: "/dashboard",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                ),
            },
            {
                name: "User Management",
                route: "/users",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                ),
            },
            {
                name: "Monitoring",
                route: "/sales/monitoring",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                ),
            },
            {
                name: "Cash-in",
                route: "/cash-in",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                ),
            },
            {
                name: "Customer Info",
                route: "/customer-info",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                ),
            },
            {
                name: "Data Master",
                route: "/data-master",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                ),
            },
        ];
    } else if (userRole === "collection_staff") {
        menus = [
            {
                name: "Dashboard",
                route: "/dashboard",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                ),
            },
            {
                name: "Monitoring",
                route: "/sales/monitoring",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                ),
            },
            {
                name: "Collection Letter",
                route: "/collection/letters",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                ),
            },
            {
                name: "Cash-in",
                route: "/cash-in",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                ),
            },
            {
                name: "Customer Info",
                route: "/customer-info",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                ),
            },
        ];
    } else {
        menus = [
            {
                name: "Dashboard",
                route: "/dashboard",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                ),
            },
            {
                name: "Monitoring",
                route: "/sales/monitoring",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                ),
            },
            {
                name: "Tellecollection",
                route: "/sales/telecollection",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                ),
            },
            {
                name: "Invoice",
                route: "/sales/invoice",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                ),
            },
            {
                name: "Cash-in",
                route: "/cash-in",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                ),
            },
            {
                name: "Customer Info",
                route: "/customer-info",
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                ),
            },
        ];
    }

    const getInitials = (name) => {
        if (!name) return "GU";
        const parts = name.trim().split(" ");
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const userInitials = getInitials(user.nama_lengkap || user.name);

    const formatRole = (role) => {
        if (role === "administrator") return "Administrator";
        if (role === "sales_staff") return lang === "id" ? "Staff Sales" : "Sales Staff";
        if (role === "collection_staff") return lang === "id" ? "Staff Kolektor" : "Collection Staff";
        return role;
    };

    const dateLocale = lang === "id" ? "id-ID" : "en-US";
    const formattedDate = new Date().toLocaleDateString(dateLocale, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    return (
        <div className="flex h-screen bg-[#F8FAFC] font-sans antialiased">
            {/* --- SIDEBAR --- */}
            <aside className="w-64 bg-[#0f172a] text-slate-200 flex flex-col fixed h-full transition-all duration-300 shadow-xl z-50">
                {/* Logo Section */}
                <div className="p-6 bg-white flex items-center justify-center border-b border-slate-100 h-20 shadow-sm">
                    <img
                        src="/images/pln-kuning.png"
                        alt="PLN Logo"
                        className="h-[44px] w-auto transition-transform hover:scale-105 duration-200"
                    />
                    <div className="ml-3 font-extrabold text-[#00adef] text-lg leading-tight tracking-tight">
                        PLN
                        <br />
                        <span className="text-[#025970] text-sm font-semibold tracking-normal">Icon Plus</span>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
                    {menus.map((menu, index) => {
                        const isActive = url && url.startsWith(menu.route) && menu.route !== "#";
                        return (
                            <Link
                                key={index}
                                href={menu.route === "#" ? "#" : menu.route}
                                className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm ${
                                    isActive
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/10 font-semibold"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                                }`}
                            >
                                <span className={`mr-3 transition-colors ${isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"}`}>
                                    {menu.icon}
                                </span>
                                {getMenuName(menu.name)}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile & Logout (Sticky Bottom) */}
                <div className="p-4 border-t border-slate-800 bg-[#0b0f19]">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-[#00adef] font-bold text-sm uppercase">
                            {userInitials}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-slate-100 truncate">
                                {user.nama_lengkap || user.name}
                            </p>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                                {formatRole(userRole)}
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="w-full bg-slate-800 text-slate-200 py-2.5 rounded-xl text-xs font-bold hover:bg-red-600 hover:text-white transition-all duration-150 flex items-center justify-center gap-2 border border-slate-700/60 hover:border-transparent shadow-sm"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3 3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        {t("logout")}
                    </Link>
                </div>
            </aside>

            {/* --- MAIN CONTENT WRAPPER --- */}
            <main className="flex-1 ml-64 overflow-y-auto h-screen">
                <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 h-16 flex items-center px-8 justify-between sticky top-0 z-40 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                        {t("system_title")}
                    </h2>
                    
                    <div className="flex items-center gap-6">
                        {/* Elegant Date Display */}
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 border border-slate-100 px-3.5 py-1.5 rounded-xl">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            {formattedDate}
                        </div>

                        {/* ID / EN Switcher */}
                        <div className="flex items-center bg-slate-100 p-1.5 rounded-xl text-xs font-bold border border-slate-200 shadow-inner">
                            <button
                                onClick={() => setLang("id")}
                                className={`px-3 py-1.5 rounded-lg transition-all duration-150 ${
                                    lang === "id"
                                        ? "bg-white text-slate-900 shadow-sm font-extrabold"
                                        : "text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                ID
                            </button>
                            <button
                                onClick={() => setLang("en")}
                                className={`px-3 py-1.5 rounded-lg transition-all duration-150 ${
                                    lang === "en"
                                        ? "bg-white text-slate-900 shadow-sm font-extrabold"
                                        : "text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                EN
                            </button>
                        </div>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto">{children}</div>
            </main>
        </div>
    );
}
