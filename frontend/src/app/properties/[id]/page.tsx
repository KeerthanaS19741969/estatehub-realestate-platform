import type { Metadata } from "next";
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

    return {
        title: `${property.title} | ${property.city} | Real Estate`,
       description: (property.description || "Explore this property and find more details.").slice(0, 160),
        openGraph: {
            title: property.title,
           description: (property.description || "Explore this property and find more details.").slice(0, 160),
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
        <main className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-4xl rounded-lg bg-white p-8 shadow">

                <a href="/" className="text-blue-600 hover:underline">
                    ← Back to Home
                </a>

<PropertyImageGallery
    images={property.images}
    title={property.title}
/>

                <h1 className="mt-6 text-3xl font-bold text-gray-800">
                    {property.title}
                </h1>

                <p className="mt-3 text-gray-600">
                    {property.locality}, {property.city}
                </p>

                <h2 className="mt-6 text-2xl font-bold text-blue-600">
                    ₹{Number(property.price).toLocaleString("en-IN")}
                </h2>

              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
    <div className="rounded-lg bg-blue-50 p-5">
        <p className="text-sm text-gray-500">Bedrooms</p>
        <p className="mt-2 text-xl font-bold text-gray-800">
            {property.bedrooms}
        </p>
    </div>

    <div className="rounded-lg bg-blue-50 p-5">
        <p className="text-sm text-gray-500">Bathrooms</p>
        <p className="mt-2 text-xl font-bold text-gray-800">
            {property.bathrooms}
        </p>
    </div>

    <div className="rounded-lg bg-blue-50 p-5">
        <p className="text-sm text-gray-500">Area</p>
        <p className="mt-2 text-xl font-bold text-gray-800">
            {property.area_sqft} sq.ft.
        </p>
    </div>

    <div className="rounded-lg bg-blue-50 p-5">
        <p className="text-sm text-gray-500">Property Type</p>
        <p className="mt-2 text-xl font-bold text-gray-800">
            {property.property_type}
        </p>
    </div>

    <div className="rounded-lg bg-blue-50 p-5">
        <p className="text-sm text-gray-500">Listing Type</p>
        <p className="mt-2 text-xl font-bold text-gray-800">
            {property.listing_type}
        </p>
    </div>
</div>

                <h2 className="mt-8 text-xl font-bold">
                    Property Description
                </h2>

                <p className="mt-3 leading-7 text-gray-600">
                    {property.description}
                </p>

                <h2 className="mt-8 text-xl font-bold">
                    Address
                </h2>

                <p className="mt-3 text-gray-600">
                    {property.address}, {property.locality}, {property.city}
                </p>
                <InquiryForm propertyId={property.id} />

                {similarProperties.length > 0 && (
    <section className="mt-12">
        <h2 className="mb-6 text-2xl font-bold text-gray-800">
            Similar Properties
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
            {similarProperties.map((similar) => (
             <div
    key={similar.id}
    className="overflow-hidden rounded-xl border bg-white shadow-sm"
>
    {similar.image_url && (
        <img
            src={`${API_BASE_URL}${similar.image_url}`}
            alt={similar.title}
            className="h-48 w-full object-cover"
        />
    )}

    <div className="p-5">
        <h3 className="text-lg font-bold text-gray-800">
            {similar.title}
        </h3>

        <p className="mt-2 text-gray-600">
            {similar.locality
                ? `${similar.locality}, ${similar.city}`
                : similar.city}
        </p>

        <p className="mt-3 text-xl font-bold text-blue-600">
            ₹{Number(similar.price).toLocaleString("en-IN")}
        </p>

        <p className="mt-2 text-sm text-gray-600">
            {similar.bedrooms} Bedrooms · {similar.bathrooms} Bathrooms
        </p>

        <a
            href={`/properties/${similar.id}`}
            className="mt-4 inline-block font-semibold text-blue-600 hover:underline"
        >
            View Property →
        </a>
    </div>
</div>
            ))}
        </div>
    </section>
)}
                
            </div>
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
                <p className="p-8 text-center text-gray-600">
                    Loading property details...
                </p>
            }
        >
            <PropertyContent params={params} />
        </Suspense>
    );
}
