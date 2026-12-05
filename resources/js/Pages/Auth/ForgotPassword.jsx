import React from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({ email: "" });

    const submit = (e) => {
        e.preventDefault();
        post("/forgot-password");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8 font-sans">
            <Head title="Lupa Password" />
            <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                    Lupa Password
                </h1>
                <p className="text-sm text-gray-500 mb-6">
                    Masukkan email akun Anda. Kami kirim link untuk membuat
                    password baru.
                </p>

                {flash?.success && (
                    <div
                        role="status"
                        className="mb-6 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800"
                    >
                        {flash.success}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none text-sm"
                            placeholder="you@example.com"
                            autoFocus
                        />
                        {errors.email && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-lg transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {processing ? "Mengirim..." : "Kirim Link Reset"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm">
                    <Link href="/" className="text-blue-900 hover:underline">
                        Kembali ke login
                    </Link>
                </p>
            </div>
        </div>
    );
}
