
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authenticatedFetch } from "@/lib/api";

const API_BASE_URL = "http://localhost:3000";

interface User {
    id: string;
    name: string;
    email: string;
}

interface Property {
    id: string;
    title: string;
    property_type: string;
    listing_type: string;
    price: number;
    city: string;
    locality: string;
    bedrooms: number;
    bathrooms: number;
    area_sqft: number;
    image_url?: string | null;
}

interface Inquiry {
    id: string;
    message: string;
    property_title: string;
    sender_name: string;
    sender_email: string;
    created_at: string;
}

export default function DashboardPage() {
    const router = useRouter();

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const [properties, setProperties] = useState<Property[]>([]);
    const [propertiesLoading, setPropertiesLoading] = useState(true);

    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [inquiriesLoading, setInquiriesLoading] = useState(true);

    async function handleDeleteProperty(propertyId: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this property?"
        );

        if (!confirmed) return;

        try {
            const response = await authenticatedFetch(
                `${API_BASE_URL}/api/properties/${propertyId}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete property.");
            }

            setProperties((previousProperties) =>
                previousProperties.filter(
                    (property) => property.id !== propertyId
                )
            );

            alert("Property deleted successfully!");
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        }
    }

    useEffect(() => {
        async function fetchProfile() {
            try {
                const response = await authenticatedFetch(
                    `${API_BASE_URL}/api/auth/profile`
                );

                if (!response.ok) {
                    localStorage.removeItem("accessToken");
                    router.push("/login");
                    return;
                }

                const data = await response.json();
                setUser(data.user);

                const propertyResponse = await authenticatedFetch(
                    `${API_BASE_URL}/api/properties/my`
                );

                if (propertyResponse.ok) {
                    const propertyData = await propertyResponse.json();
                    setProperties(propertyData.properties);
                }

                const inquiryResponse = await authenticatedFetch(
                    `${API_BASE_URL}/api/inquiries/received`
                );

                if (inquiryResponse.ok) {
                    const inquiryData = await inquiryResponse.json();
                    setInquiries(inquiryData.inquiries);
                }
            } catch {
                console.error("Unable to fetch dashboard data.");
            } finally {
                setLoading(false);
                setPropertiesLoading(false);
                setInquiriesLoading(false);
            }
        }

        fetchProfile();
    }, [router]);

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50">
                <p className="font-semibold text-slate-500">
                    Loading your dashboard...
                </p>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <p className="text-lg font-semibold text-slate-700">
                        Unable to load your profile.
                    </p>
                    <Link href="/login" className="mt-4 inline-block font-semibold text-blue-600">
                        Login again
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">

                {/* Dashboard Header */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-blue-950 to-blue-700 px-6 py-10 text-white shadow-lg md:px-10 md:py-12">
                    <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-widest text-cyan-300">
                                EstateHub Dashboard
                            </p>

                            <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">
                                Welcome back, {user.name}!
                            </h1>

                            <p className="mt-3 text-sm text-blue-100 md:text-base">
                                Manage your properties and keep track of inquiries.
                            </p>
                        </div>

                        <Link
                            href="/properties/create"
                            className="w-fit rounded-xl bg-cyan-400 px-6 py-3 font-bold text-slate-950 shadow transition hover:bg-cyan-300"
                        >
                            + Add Property
                        </Link>
                    </div>
                </section>

                {/* Statistics */}
                <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold text-slate-500">
                                My Properties
                            </p>
                            <span className="rounded-xl bg-blue-50 px-3 py-2 text-xl">
                                🏠
                            </span>
                        </div>
                        <p className="mt-4 text-3xl font-extrabold text-slate-900">
                            {propertiesLoading ? "..." : properties.length}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Properties listed by you
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold text-slate-500">
                                Received Inquiries
                            </p>
                            <span className="rounded-xl bg-cyan-50 px-3 py-2 text-xl">
                                ✉️
                            </span>
                        </div>
                        <p className="mt-4 text-3xl font-extrabold text-slate-900">
                            {inquiriesLoading ? "..." : inquiries.length}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            People interested in your properties
                        </p>
                    </div>

                    <Link
                        href="/"
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:col-span-2 lg:col-span-1"
                    >
                        <div className="flex items-center justify-between">
                            <p className="font-semibold text-slate-500">
                                Explore Properties
                            </p>
                            <span className="rounded-xl bg-emerald-50 px-3 py-2 text-xl">
                                🔎
                            </span>
                        </div>
                        <p className="mt-4 text-xl font-extrabold text-blue-600">
                            Browse Listings →
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                            Discover properties available on EstateHub.
                        </p>
                    </Link>
                </section>

                {/* Profile */}
                <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                                Account Information
                            </p>
                            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                                My Profile
                            </h2>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                    </div>

                    <div className="mt-6 grid gap-5 border-t border-slate-100 pt-6 md:grid-cols-2">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Full Name
                            </p>
                            <p className="mt-2 font-semibold text-slate-800">
                                {user.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Email Address
                            </p>
                            <p className="mt-2 break-all font-semibold text-slate-800">
                                {user.email}
                            </p>
                        </div>
                    </div>
                </section>

                {/* My Properties */}
                <section className="mt-10">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                                Property Management
                            </p>
                            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                                My Properties
                            </h2>
                        </div>

                        <Link
                            href="/properties/create"
                            className="rounded-xl border border-blue-200 bg-white px-5 py-2.5 text-sm font-bold text-blue-600 transition hover:bg-blue-50"
                        >
                            + Add New
                        </Link>
                    </div>

                    {propertiesLoading ? (
                        <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
                            Loading your properties...
                        </div>
                    ) : properties.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                            <p className="text-xl font-bold text-slate-800">
                                No properties listed yet
                            </p>
                            <p className="mt-2 text-sm text-slate-500">
                                Start listing your property to reach potential buyers and tenants.
                            </p>
                            <Link
                                href="/properties/create"
                                className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
                            >
                                List Your First Property
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {properties.map((property) => (
                                <div
                                    key={property.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div className="relative h-52 overflow-hidden bg-slate-200">
                                        <img
                                            src={
                                                property.image_url
                                                    ? `${API_BASE_URL}${property.image_url}`
                                                    : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"
                                            }
                                            alt={property.title}
                                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                                        />

                                        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold capitalize text-blue-700 shadow">
                                            {property.listing_type}
                                        </span>
                                    </div>

                                    <div className="p-5">
                                        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                            {property.property_type}
                                        </p>

                                        <h3 className="mt-2 line-clamp-1 text-lg font-bold text-slate-900">
                                            {property.title}
                                        </h3>

                                        <p className="mt-2 text-sm text-slate-500">
                                            {property.locality}, {property.city}
                                        </p>

                                        <p className="mt-4 text-xl font-extrabold text-slate-900">
                                            ₹{Number(property.price).toLocaleString("en-IN")}
                                        </p>

                                        <p className="mt-3 text-xs text-slate-500">
                                            {property.bedrooms} Bedrooms · {property.bathrooms} Bathrooms · {property.area_sqft} sq.ft.
                                        </p>

                                        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                                            <Link
                                                href={`/properties/${property.id}`}
                                                className="rounded-lg bg-slate-100 px-3 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                                            >
                                                View
                                            </Link>

                                            <Link
                                                href={`/properties/${property.id}/edit`}
                                                className="rounded-lg bg-blue-50 px-3 py-2.5 text-center text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                onClick={() => handleDeleteProperty(property.id)}
                                                className="col-span-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                            >
                                                Delete Property
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Received Inquiries */}
                <section className="mt-12 pb-10">
                    <div className="mb-6">
                        <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                            Customer Communication
                        </p>
                        <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                            Received Inquiries
                        </h2>
                    </div>

                    {inquiriesLoading ? (
                        <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
                            Loading inquiries...
                        </div>
                    ) : inquiries.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                            <p className="text-xl font-bold text-slate-800">
                                No inquiries yet
                            </p>
                            <p className="mt-2 text-sm text-slate-500">
                                Inquiries from interested buyers and tenants will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2">
                            {inquiries.map((inquiry) => (
                                <div
                                    key={inquiry.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                                >
                                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                        Property Inquiry
                                    </p>

                                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                                        {inquiry.property_title}
                                    </h3>

                                    <div className="mt-4 rounded-xl bg-slate-50 p-4">
                                        <p className="font-semibold text-slate-800">
                                            {inquiry.sender_name}
                                        </p>

                                        <p className="mt-1 break-all text-sm text-slate-500">
                                            {inquiry.sender_email}
                                        </p>
                                    </div>

                                    <p className="mt-4 text-sm leading-6 text-slate-700">
                                        {inquiry.message}
                                    </p>

                                    <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">
                                        Received: {new Date(inquiry.created_at).toLocaleString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
