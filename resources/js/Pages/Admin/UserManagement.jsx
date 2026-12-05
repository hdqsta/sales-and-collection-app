import React from "react";
import { Head, useForm, router, Link } from "@inertiajs/react";
import SidebarLayout from "@/Layouts/SidebarLayout";
import Swal from "sweetalert2";
import { useLanguage } from "@/Contexts/LanguageContext";
import {
    PageHeader, Card, Badge, Pagination, EmptyState, buttonClass,
    inputClass, thClass, tdClass, useFlashAlert,
} from "@/Components/UI";

const roleTones = { administrator: "slate", collection_staff: "blue", sales_staff: "purple" };

export default function UserManagement({ users, filters }) {
    const { t } = useLanguage();
    useFlashAlert();

    const { data, setData, get } = useForm({ search: filters.search || "" });

    const handleSearch = (e) => {
        e.preventDefault();
        get("/users", { preserveState: true });
    };

    const handleDelete = (user) => {
        Swal.fire({
            title: t("delete_user_q"),
            text: t("delete_user_text", { name: user.nama_lengkap }),
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            confirmButtonText: t("delete"),
            cancelButtonText: t("cancel"),
        }).then((result) => {
            if (!result.isConfirmed) return;
            router.delete(`/users/${user.user_id}`, {
                preserveScroll: true,
                onError: (errors) => Swal.fire({ icon: "error", title: t("failed"), text: errors.error }),
            });
        });
    };

    return (
        <SidebarLayout>
            <Head title={t("user_management")} />
            <PageHeader
                title={t("user_management")}
                subtitle={t("user_management_sub")}
                actions={
                    <Link href="/users/create" className={buttonClass("primary")}>
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        {t("add_user")}
                    </Link>
                }
            />

            <Card>
                <form onSubmit={handleSearch} className="border-b border-slate-100 p-4">
                    <input
                        type="search"
                        aria-label={t("search_user")}
                        placeholder={t("search_user")}
                        className={`${inputClass} md:w-80`}
                        value={data.search}
                        onChange={(e) => setData("search", e.target.value)}
                    />
                </form>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className={thClass}>{t("name")}</th>
                                <th className={thClass}>{t("username")}</th>
                                <th className={thClass}>{t("email")}</th>
                                <th className={thClass}>{t("role")}</th>
                                <th className={thClass}>{t("status")}</th>
                                <th className={`${thClass} text-right`}>{t("action")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {users.data.map((user) => (
                                <tr key={user.user_id} className="hover:bg-slate-50">
                                    <td className={`${tdClass} font-bold text-slate-900`}>{user.nama_lengkap}</td>
                                    <td className={tdClass}>{user.username}</td>
                                    <td className={`${tdClass} text-slate-500`}>{user.email}</td>
                                    <td className={tdClass}>
                                        <Badge tone={roleTones[user.role]}>{t(`role_${user.role}`)}</Badge>
                                    </td>
                                    <td className={tdClass}>
                                        <Badge tone={user.status === "aktif" ? "green" : "red"}>
                                            {t(user.status === "aktif" ? "active" : "inactive")}
                                        </Badge>
                                    </td>
                                    <td className={`${tdClass} text-right`}>
                                        <div className="flex justify-end gap-2">
                                            <Link href={`/users/${user.user_id}/edit`} className={buttonClass("secondary", "sm")}>
                                                {t("edit")}
                                            </Link>
                                            <button type="button" onClick={() => handleDelete(user)} className={buttonClass("ghost", "sm") + " text-red-600 hover:bg-red-50"}>
                                                {t("delete")}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {users.data.length === 0 && <EmptyState>{t("no_users")}</EmptyState>}
                </div>
                <Pagination links={users.links} />
            </Card>
        </SidebarLayout>
    );
}
