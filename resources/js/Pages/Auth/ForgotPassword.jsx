import React from "react";
import { Link, useForm } from "@inertiajs/react";
import AuthLayout from "@/Components/AuthLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import { Field, inputClass, buttonClass } from "@/Components/UI";

export default function ForgotPassword() {
    const { t } = useLanguage();
    const { data, setData, post, processing, errors } = useForm({ email: "" });

    const submit = (e) => {
        e.preventDefault();
        post("/forgot-password");
    };

    return (
        <AuthLayout title={t("forgot_password_title")} heading={t("forgot_password_title")} subtitle={t("forgot_password_sub")}>
            <form onSubmit={submit} className="space-y-5">
                <Field label={t("email")} htmlFor="email" error={errors.email}>
                    <input id="email" type="email" autoComplete="email" autoFocus className={inputClass} value={data.email} onChange={(e) => setData("email", e.target.value)} />
                </Field>
                <button type="submit" disabled={processing} className={`${buttonClass("primary")} w-full py-3`}>
                    {processing ? t("sending") : t("send_reset_link")}
                </button>
                <p className="text-center text-sm">
                    <Link href="/" className="rounded font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500">{t("back_to_login")}</Link>
                </p>
            </form>
        </AuthLayout>
    );
}
