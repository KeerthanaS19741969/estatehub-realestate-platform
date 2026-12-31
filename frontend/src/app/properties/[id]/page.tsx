
import type { Metadata } from "next";
import Link from "next/link";
import PropertyImageGallery from "./PropertyImageGallery";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import InquiryForm from "./InquiryForm";

const API_BASE_URL = "http://localhost:3000";

interface Property {
    id: string;
    title: string;
    description: string;
    property_type: string;
    listing_type: string;
    price: number;
    city: string;
    locality: string;
    address: string;
    bedrooms: number;
    bathrooms: number;
    area_sqft: number;
    image_url?: string | null;
    images?: string[];
}

interface SimilarProperty {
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

async function getProperty(id: string): Promise<Property | null> {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/properties/${id}`,
            { cache: "no-store" }
        );

        if (!response.ok) {
            return null;
        }

        const data = await response.json();
        return data.property;
    } catch {
        return null;
    }
}

export async function generateMetadata({
    params
}: {
    params: Promise<{ id: string }>
}): Promise<Metadata> {
    const { id } = await params;
    const property = await getProperty(id);

    if (!property) {
        return {
            title: "Property Not Found",
            description: "The requested property could not be found."
        };
    }

    const description = (
        property.description ||
        "Explore this property and find more details."
    ).slice(0, 160);

    return {
        title: `${property.title} | ${property.city} | EstateHub`,
        description,
        openGraph: {
            title: property.title,
            description,
            type: "website",
            images: property.images?.[0]
                ? [`${API_BASE_URL}${property.images[0]}`]
                : []
        }
    };
}

async function getSimilarProperties(
    id: string
): Promise<SimilarProperty[]> {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/properties/${id}/similar`,
            { cache: "no-store" }
        );

        if (!response.ok) {
            return [];
        }

        const data = await response.json();
        return data.properties;
    } catch {
        return [];
    }
}

async function PropertyContent({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const property = await getProperty(id);

    if (!property) {
        notFound();
    }

    const similarProperties = await getSimilarProperties(id);

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

                {/* Back navigation */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                >
                    ← Back to Properties
                </Link>

                {/* Property heading */}
                <div className="mt-7 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                    <div>
                        <div className="mb-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-700">
                                {property.listing_type}
                            </span>
                            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                                {property.property_type}
                            </span>
                        </div>

                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
                            {property.title}
                        </h1>

                        <p className="mt-3 text-base text-slate-500">
                            <span className="mr-2">📍</span>
                            {property.locality}, {property.city}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-blue-100 bg-white px-6 py-4 shadow-sm">
                        <p className="text-sm font-medium text-slate-500">
                            Property Price
                        </p>
                        <p className="mt-1 text-3xl font-extrabold text-blue-700">
                            ₹{Number(property.price).toLocaleString("en-IN")}
                        </p>
                    </div>
                </div>

                {/* Image gallery */}
                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                    <PropertyImageGallery
                        images={property.images}
                        title={property.title}
                    />
                </div>

                {/* Main content layout */}
                <div className="mt-8 grid gap-8 lg:grid-cols-3">

                    {/* Left content */}
                    <div className="space-y-8 lg:col-span-2">

                        {/* Property overview */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                            <h2 className="text-xl font-extrabold text-slate-900">
                                Property Overview
                            </h2>

                            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                                <div className="rounded-xl bg-slate-50 p-5">
                                    <p className="text-2xl">🛏️</p>
                                    <p className="mt-3 text-sm text-slate-500">
                                        Bedrooms
                                    </p>
                                    <p className="mt-1 text-xl font-bold text-slate-900">
                                        {property.bedrooms}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-5">
                                    <p className="text-2xl">🚿</p>
                                    <p className="mt-3 text-sm text-slate-500">
                                        Bathrooms
                                    </p>
                                    <p className="mt-1 text-xl font-bold text-slate-900">
                                        {property.bathrooms}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-5">
                                    <p className="text-2xl">📐</p>
                                    <p className="mt-3 text-sm text-slate-500">
                                        Built-up Area
                                    </p>
                                    <p className="mt-1 text-xl font-bold text-slate-900">
                                        {property.area_sqft} sq.ft.
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-5">
                                    <p className="text-2xl">🏠</p>
                                    <p className="mt-3 text-sm text-slate-500">
                                        Property Type
                                    </p>
                                    <p className="mt-1 text-lg font-bold capitalize text-slate-900">
                                        {property.property_type}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-5">
                                    <p className="text-2xl">📋</p>
                                    <p className="mt-3 text-sm text-slate-500">
                                        Listing Type
                                    </p>
                                    <p className="mt-1 text-lg font-bold capitalize text-slate-900">
                                        {property.listing_type}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Description */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                            <h2 className="text-xl font-extrabold text-slate-900">
                                About This Property
                            </h2>

                            <p className="mt-4 whitespace-pre-line text-base leading-8 text-slate-600">
                                {property.description || "No description available."}
                            </p>
                        </section>

                        {/* Location */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                            <h2 className="text-xl font-extrabold text-slate-900">
                                Property Location
                            </h2>

                            <div className="mt-5 rounded-xl bg-slate-50 p-5">
                                <p className="text-sm font-semibold text-slate-500">
                                    Full Address
                                </p>
                                <p className="mt-2 leading-7 text-slate-800">
                                    {property.address}, {property.locality}, {property.city}
                                </p>
                            </div>
                        </section>
                    </div>

                    {/* Right sidebar */}
                    <aside className="space-y-6">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <p className="text-sm font-semibold text-slate-500">
                                Interested in this property?
                            </p>

                            <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                                Contact the Property Owner
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Send an inquiry to learn more about this property.
                            </p>

                            <div className="mt-6">
                                <InquiryForm propertyId={property.id} />
                            </div>
                        </div>
                    </aside>
                </div>

                {/* Similar properties */}
                {similarProperties.length > 0 && (
                    <section className="mt-16">
                        <div className="mb-7">
                            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                                You may also like
                            </p>

                            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                                Similar Properties
                            </h2>

                            <p className="mt-2 text-slate-500">
                                Explore other properties that may match your requirements.
                            </p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {similarProperties.map((similar) => (
                                <article
                                    key={similar.id}
                                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    {similar.image_url ? (
                                        <img
                                            src={`${API_BASE_URL}${similar.image_url}`}
                                            alt={similar.title}
                                            className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-52 items-center justify-center bg-slate-100 text-5xl">
                                            🏠
                                        </div>
                                    )}

                                    <div className="p-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold capitalize text-blue-700">
                                                {similar.listing_type}
                                            </span>

                                            <span className="text-xs text-slate-500">
                                                {similar.property_type}
                                            </span>
                                        </div>

                                        <h3 className="mt-4 line-clamp-1 text-lg font-bold text-slate-900">
                                            {similar.title}
                                        </h3>

                                        <p className="mt-2 text-sm text-slate-500">
                                            📍 {similar.locality
                                                ? `${similar.locality}, ${similar.city}`
                                                : similar.city}
                                        </p>

                                        <p className="mt-4 text-2xl font-extrabold text-blue-700">
                                            ₹{Number(similar.price).toLocaleString("en-IN")}
                                        </p>

                                        <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                                            <span>🛏️ {similar.bedrooms} Beds</span>
                                            <span>🚿 {similar.bathrooms} Baths</span>
                                            <span>📐 {similar.area_sqft} sq.ft.</span>
                                        </div>

                                        <Link
                                            href={`/properties/${similar.id}`}
                                            className="mt-5 block rounded-xl bg-slate-900 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-blue-700"
                                        >
                                            View Property →
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Footer */}
            <footer className="mt-16 bg-slate-950 px-6 py-8 text-center text-sm text-slate-400">
                © 2026 EstateHub. All rights reserved.
            </footer>
        </main>
    );
}

export default function PropertyDetails({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-50">
                    <p className="font-medium text-slate-500">
                        Loading property details...
                    </p>
                </div>
            }
        >
            <PropertyContent params={params} />
        </Suspense>
    );
}
