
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
        <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-8 py-5 shadow">
            <Link href="/" className="text-2xl font-bold text-blue-600">
                EstateHub
            </Link>

            <div className="flex flex-wrap items-center gap-6">
                <Link href="/">Home</Link>

                <Link href="/#properties">Properties</Link>

                {token ? (
                    <>
                        <Link href="/dashboard">
                            Dashboard
                        </Link>

                        <Link
                            href="/properties/create"
                            className="font-semibold text-blue-600"
                        >
                            Add Property
                        </Link>

                        <button
                            onClick={handleLogout}
                            className="font-semibold text-red-600 hover:text-red-700"
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link href="/login">Login</Link>
                        <Link href="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
