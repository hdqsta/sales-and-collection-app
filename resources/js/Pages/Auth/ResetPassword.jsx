import React from "react";
import { Link, useForm } from "@inertiajs/react";
import AuthLayout from "@/Components/AuthLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import { Field, inputClass, buttonClass } from "@/Components/UI";

export default function ResetPassword({ token, email }) {
    const { t } = useLanguage();
    const { data, setData, post, processing, errors } = useForm({
        token,
        email,
        password: "",
        password_confirmation: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post("/reset-password");
    };

    return (
        <AuthLayout title={t("new_password_title")} heading={t("new_password_title")}>
            <form onSubmit={submit} className="space-y-5">
                <Field label={t("email")} htmlFor="email" error={errors.email}>
                    <input id="email" type="email" autoComplete="email" className={inputClass} value={data.email} onChange={(e) => setData("email", e.target.value)} />
                </Field>
                <Field label={t("new_password")} htmlFor="password" error={errors.password} hint={t("password_min_hint")}>
                    <input id="password" type="password" autoComplete="new-password" autoFocus className={inputClass} value={data.password} onChange={(e) => setData("password", e.target.value)} />
                </Field>
                <Field label={t("password_confirm")} htmlFor="password_confirmation">
                    <input id="password_confirmation" type="password" autoComplete="new-password" className={inputClass} value={data.password_confirmation} onChange={(e) => setData("password_confirmation", e.target.value)} />
                </Field>
                <button type="submit" disabled={processing} className={`${buttonClass("primary")} w-full py-3`}>
                    {processing ? t("saving") : t("save_password")}
                </button>
                <p className="text-center text-sm">
                    <Link href="/" className="rounded font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500">{t("back_to_login")}</Link>
                </p>
            </form>
        </AuthLayout>
    );
}
