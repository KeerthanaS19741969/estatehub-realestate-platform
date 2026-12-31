
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
    const router = useRouter();
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        setToken(localStorage.getItem("accessToken"));
    }, []);

    async function handleLogout() {
        try {
            await fetch("http://localhost:3000/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            localStorage.removeItem("accessToken");
            setToken(null);
            router.push("/login");
        }
    }

    return (
        <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-extrabold text-white shadow-sm">
                        E
                    </div>

                    <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                        Estate<span className="text-blue-600">Hub</span>
                    </span>
                </Link>

                {/* Navigation */}
                <div className="flex flex-wrap items-center gap-3 text-sm font-semibold sm:gap-6">

                    <Link
                        href="/"
                        className="text-slate-600 transition hover:text-blue-600"
                    >
                        Home
                    </Link>

                    <Link
                        href="/#properties"
                        className="text-slate-600 transition hover:text-blue-600"
                    >
                        Properties
                    </Link>

                    {token ? (
                        <>
                            <Link
                                href="/dashboard"
                                className="text-slate-600 transition hover:text-blue-600"
                            >
                                Dashboard
                            </Link>

                            <Link
                                href="/properties/create"
                                className="rounded-xl bg-blue-600 px-4 py-2.5 text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
                            >
                                + Add Property
                            </Link>

                            <button
                                onClick={handleLogout}
                                className="rounded-xl border border-red-200 px-4 py-2.5 text-red-600 transition hover:bg-red-50"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-slate-600 transition hover:text-blue-600"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-xl bg-blue-600 px-5 py-2.5 text-white shadow-sm transition hover:bg-blue-700"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
