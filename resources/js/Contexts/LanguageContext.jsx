import React, { createContext, useContext, useState, useEffect } from "react";
import id from "@/lang/id";
import en from "@/lang/en";

const LanguageContext = createContext();

const translations = { id, en };

const readStoredLang = () => {
    try {
        return localStorage.getItem("app_lang") === "en" ? "en" : "id";
    } catch {
        return "id";
    }
};

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(readStoredLang);

    useEffect(() => {
        try {
            localStorage.setItem("app_lang", lang);
        } catch {
            // Penyimpanan diblokir (mode privat): pilihan bahasa hanya untuk sesi ini.
        }
        document.documentElement.lang = lang;
    }, [lang]);

    // t("key", { name: "x" }) mengganti {name}; key yang belum diterjemahkan tampil apa adanya.
    const t = (key, params) => {
        let text = translations[lang]?.[key] ?? translations.id[key] ?? String(key);
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                text = text.replaceAll(`{${k}}`, v);
            }
        }
        return text;
    };

    const toggleLanguage = () => {
        setLang((prev) => (prev === "id" ? "en" : "id"));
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
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
