
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_BASE_URL = "http://localhost:3000";

export default function RegisterPage() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/auth/register`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            localStorage.setItem("accessToken", data.accessToken);
            router.push("/");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4 md:p-8">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:min-h-[650px] md:grid-cols-2">

                {/* Left Brand Section */}
                <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 p-12 text-white md:flex">
                    <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
                    <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-blue-300/10 blur-3xl" />

                    <Link href="/" className="relative text-3xl font-extrabold">
                        Estate<span className="text-cyan-300">Hub</span>
                    </Link>

                    <div className="relative">
                        <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
                            Start your journey
                        </p>

                        <h1 className="mt-5 text-5xl font-extrabold leading-tight">
                            Discover
                            <span className="block text-cyan-300">
                                your dream
                            </span>
                            home.
                        </h1>

                        <p className="mt-6 max-w-sm leading-7 text-blue-100">
                            Create your account and explore properties,
                            connect with owners and discover your next home.
                        </p>
                    </div>

                    <p className="relative text-sm text-blue-200">
                        Find your place. Begin your story.
                    </p>
                </section>

                {/* Registration Form */}
                <section className="flex items-center justify-center px-6 py-10 sm:px-12">
                    <div className="w-full max-w-md">

                        <Link
                            href="/"
                            className="text-2xl font-extrabold text-slate-900 md:hidden"
                        >
                            Estate<span className="text-blue-600">Hub</span>
                        </Link>

                        <div className="mt-6 md:mt-0">
                            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                                Join EstateHub
                            </p>

                            <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
                                Create your account
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-slate-500">
                                Register to explore properties and find your perfect place.
                            </p>
                        </div>

                        <form onSubmit={handleRegister} className="mt-8 space-y-5">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    autoComplete="name"
                                    placeholder="Enter your full name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoComplete="email"
                                    placeholder="Enter your email"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    placeholder="Create a password (minimum 8 characters)"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                />

                                <p className="mt-2 text-xs text-slate-400">
                                    Password must contain at least 8 characters.
                                </p>
                            </div>

                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-blue-600 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-slate-400"
                            >
                                {loading ? "Creating account..." : "Create Account →"}
                            </button>
                        </form>

                        <div className="mt-7 border-t border-slate-100 pt-6 text-center">
                            <p className="text-sm text-slate-600">
                                Already have an account?{" "}
                                <Link
                                    href="/login"
                                    className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
                                >
                                    Login
                                </Link>
                            </p>

                            <Link
                                href="/"
                                className="mt-5 inline-block text-sm font-medium text-slate-400 transition hover:text-blue-600"
                            >
                                ← Back to Home
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
