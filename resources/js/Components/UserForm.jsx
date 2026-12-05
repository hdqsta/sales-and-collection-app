import React from "react";
import { Head, useForm, Link } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import { useLanguage } from "@/Contexts/LanguageContext";
import { PageHeader, Card, Field, inputClass, buttonClass } from "@/Components/UI";

// Dipakai Admin/UserCreate (user = null) dan Admin/UserEdit.
export default function UserForm({ user = null }) {
    const { t } = useLanguage();
    const isEdit = user !== null;

    const { data, setData, post, put, processing, errors } = useForm({
        user_id: user?.user_id ?? "",
        nama_lengkap: user?.nama_lengkap ?? "",
        username: user?.username ?? "",
        email: user?.email ?? "",
        password: "",
        password_confirmation: "",
        role: user?.role ?? "sales_staff",
        status: user?.status ?? "aktif",
    });

    const submit = (e) => {
        e.preventDefault();
        isEdit ? put(`/users/${user.user_id}`) : post("/users");
    };

    const title = isEdit ? t("edit_user_title", { name: user.nama_lengkap }) : t("add_user");
    const bind = (field) => ({
        id: field,
        value: data[field],
        onChange: (e) => setData(field, e.target.value),
        className: inputClass,
    });

    return (
        <SidebarLayout>
            <Head title={title} />
            <PageHeader title={title} />

            <Card className="max-w-4xl p-6">
                <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Field label={t("user_id")} htmlFor="user_id" error={errors.user_id} hint={isEdit ? null : t("user_id_hint")}>
                        <input type="text" {...bind("user_id")} readOnly={isEdit} disabled={isEdit} />
                    </Field>
                    <Field label={t("full_name")} htmlFor="nama_lengkap" error={errors.nama_lengkap}>
                        <input type="text" {...bind("nama_lengkap")} />
                    </Field>
                    <Field label={t("username")} htmlFor="username" error={errors.username}>
                        <input type="text" autoComplete="off" {...bind("username")} />
                    </Field>
                    <Field label={t("email")} htmlFor="email" error={errors.email}>
                        <input type="email" {...bind("email")} />
                    </Field>
                    <Field label={t("role")} htmlFor="role" error={errors.role}>
                        <select {...bind("role")}>
                            <option value="sales_staff">{t("role_sales_staff")}</option>
                            <option value="collection_staff">{t("role_collection_staff")}</option>
                            <option value="administrator">{t("role_administrator")}</option>
                        </select>
                    </Field>
                    <Field label={t("status")} htmlFor="status" error={errors.status} hint={t("status_hint")}>
                        <select {...bind("status")}>
                            <option value="aktif">{t("active")}</option>
                            <option value="nonaktif">{t("inactive")}</option>
                        </select>
                    </Field>
                    <Field label={t("password")} htmlFor="password" error={errors.password} hint={isEdit ? t("password_keep_hint") : t("password_min_hint")}>
                        <input type="password" autoComplete="new-password" {...bind("password")} />
                    </Field>
                    <Field label={t("password_confirm")} htmlFor="password_confirmation">
                        <input type="password" autoComplete="new-password" {...bind("password_confirmation")} />
                    </Field>

                    <div className="mt-2 flex justify-end gap-2 md:col-span-2">
                        <Link href="/users" className={buttonClass("secondary")}>
                            {t("cancel")}
                        </Link>
                        <button type="submit" disabled={processing} className={buttonClass("primary")}>
                            {processing ? t("saving") : t("save")}
                        </button>
                    </div>
                </form>
            </Card>
        </SidebarLayout>
    );
}
