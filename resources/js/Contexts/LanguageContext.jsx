import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
    id: {
        // Sidebar & General
        dashboard: "Dashboard",
        user_management: "Manajemen Pengguna",
        monitoring: "Monitoring",
        cash_in: "Kas Masuk",
        customer_info: "Info Pelanggan",
        data_master: "Data Master",
        logout: "Keluar",
        welcome_back: "Selamat Datang Kembali",
        logged_in_as: "Anda masuk sebagai",
        language: "Bahasa",
        today: "Hari Ini",
        system_title: "Sistem Sales & Collection",
        collection_letters: "Surat Penagihan",
        invoice: "Tagihan (Invoice)",
        telecollection: "Telecollection",

        // Dashboard Stats
        active_invoices: "Total Tagihan Aktif",
        need_follow_up: "Perlu Tindakan",
        collection_rate: "Rasio Penagihan",
        achieved: "Tercapai",
        no_followup_history: "Belum ada riwayat follow-up",
        invoices: "Invoice",
        customers: "Pelanggan",
        from_total: "dari total",
        under_active_invoices: "Seluruh tagihan outstanding",
        under_need_followup: "Tagihan belum di-follow-up",
        under_collection_rate: "Persentase tagihan lunas",

        // Dashboard extra panels
        recent_activity: "Aktivitas Tindakan Terakhir",
        recent_activity_sub: "Tindakan follow-up yang baru saja dilakukan oleh sales",
        upcoming_due: "Tagihan Jatuh Tempo Terdekat",
        upcoming_due_sub: "Daftar tagihan yang mendekati batas waktu pembayaran",
        no_recent_activity: "Belum ada aktivitas follow-up terbaru",
        no_upcoming_due: "Tidak ada tagihan yang akan jatuh tempo dalam waktu dekat",

        // Table headers & buttons
        customer: "Pelanggan",
        due_date: "Jatuh Tempo",
        amount: "Nominal",
        status: "Status",
        action: "Aksi",
        date: "Tanggal",
        notes: "Catatan",
        staff: "Sales Staff",
        details: "Detail",
        days_overdue: "Hari Terlambat",
        days_remaining: "Hari Tersisa",
        invoice_id: "ID Invoice",
        progress: "Progress",
        
        // Statuses
        unpaid: "Belum Bayar",
        paid: "Lunas",
        active: "Aktif",
        inactive: "Non-Aktif"
    },
    en: {
        // Sidebar & General
        dashboard: "Dashboard",
        user_management: "User Management",
        monitoring: "Monitoring",
        cash_in: "Cash-in",
        customer_info: "Customer Info",
        data_master: "Data Master",
        logout: "Logout",
        welcome_back: "Welcome Back",
        logged_in_as: "You are logged in as",
        language: "Language",
        today: "Today",
        system_title: "Sales & Collection System",
        collection_letters: "Collection Letters",
        invoice: "Invoices",
        telecollection: "Telecollection",

        // Dashboard Stats
        active_invoices: "Total Active Invoices",
        need_follow_up: "Needs Action",
        collection_rate: "Collection Rate",
        achieved: "Achieved",
        no_followup_history: "No follow-up history yet",
        invoices: "Invoices",
        customers: "Customers",
        from_total: "of total",
        under_active_invoices: "All outstanding invoices",
        under_need_followup: "Invoices pending follow-up",
        under_collection_rate: "Percentage of paid invoices",

        // Dashboard extra panels
        recent_activity: "Recent Follow-Up Activities",
        recent_activity_sub: "Follow-up actions recently performed by sales staff",
        upcoming_due: "Upcoming Due Invoices",
        upcoming_due_sub: "List of invoices approaching their payment deadlines",
        no_recent_activity: "No recent follow-up activity found",
        no_upcoming_due: "No upcoming due invoices found",

        // Table headers & buttons
        customer: "Customer",
        due_date: "Due Date",
        amount: "Amount",
        status: "Status",
        action: "Action",
        date: "Date",
        notes: "Notes",
        staff: "Sales Staff",
        details: "Details",
        days_overdue: "Days Overdue",
        days_remaining: "Days Remaining",
        invoice_id: "Invoice ID",
        progress: "Progress",

        // Statuses
        unpaid: "Unpaid",
        paid: "Paid",
        active: "Active",
        inactive: "Inactive"
    }
};

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(() => {
        return localStorage.getItem('app_lang') || 'id';
    });

    useEffect(() => {
        localStorage.setItem('app_lang', lang);
    }, [lang]);

    const t = (key) => {
        return translations[lang]?.[key] || key;
    };

    const toggleLanguage = () => {
        setLang((prev) => (prev === 'id' ? 'en' : 'id'));
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, t, toggleLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
