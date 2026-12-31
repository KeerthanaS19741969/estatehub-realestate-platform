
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
                    localStorage.removeItem("refreshToken");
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
                console.error("Unable to fetch profile.");
           } finally {
    setLoading(false);
    setPropertiesLoading(false);
    setInquiriesLoading(false);
}
        }

        fetchProfile();
    }, [router]);

    if (loading) {
        return <p className="p-8 text-center">Loading dashboard...</p>;
    }

    if (!user) {
        return <p className="p-8 text-center">Unable to load profile.</p>;
    }

    return (
        <main className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-6xl">

                <h1 className="text-3xl font-bold text-gray-800">
                    Welcome, {user.name}!
                </h1>

                <div className="mt-6 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-blue-600">
                        My Profile
                    </h2>

                    <p className="mt-4 text-gray-700">
                        Name: {user.name}
                    </p>

                    <p className="mt-2 text-gray-700">
                        Email: {user.email}
                    </p>

                    <p className="mt-2 break-all text-gray-700">
                        User ID: {user.id}
                    </p>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-3">
                    <Link
                        href="/"
                        className="rounded-xl bg-white p-6 shadow hover:shadow-lg"
                    >
                        <h2 className="text-xl font-bold text-blue-600">
                            Browse Properties
                        </h2>
                        <p className="mt-2 text-gray-600">
                            Explore available properties.
                        </p>
                    </Link>

                   <div className="rounded-xl bg-white p-6 shadow">
    <h2 className="text-xl font-bold text-blue-600">
        My Properties ({properties.length})
    </h2>

    {propertiesLoading ? (
        <p className="mt-4 text-gray-600">
            Loading your properties...
        </p>
    ) : properties.length === 0 ? (
        <p className="mt-4 text-gray-600">
            You haven't listed any properties yet.
        </p>
    ) : (
        <div className="mt-4 space-y-4">
            {properties.map((property) => (
                <div
                    key={property.id}
                    className="rounded-lg border p-4"
                >
                    <img
    src={
        property.image_url
            ? `${API_BASE_URL}${property.image_url}`
            : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"
    }
    alt={property.title}
    className="mb-3 h-40 w-full rounded-lg object-cover"
/>
                    <h3 className="font-bold text-gray-800">
                        {property.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-600">
                        {property.locality}, {property.city}
                    </p>

                    <p className="mt-2 font-semibold text-blue-600">
                        ₹{Number(property.price).toLocaleString("en-IN")}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                        {property.property_type} · {property.listing_type}
                    </p>

                    <Link
                        href={`/properties/${property.id}`}
                        className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
                    >
                        View Property
                    </Link>

                    <Link
    href={`/properties/${property.id}/edit`}
    className="ml-4 inline-block text-sm font-semibold text-green-600 hover:underline"
>
    Edit Property
</Link>

<button
    onClick={() => handleDeleteProperty(property.id)}
    className="ml-4 inline-block text-sm font-semibold text-red-600 hover:underline"
>
    Delete Property
</button>
                </div>
            ))}
        </div>
    )}
</div>

                   <div className="rounded-xl bg-white p-6 shadow">
    <h2 className="text-xl font-bold text-blue-600">
        Received Inquiries ({inquiries.length})
    </h2>

    {inquiriesLoading ? (
        <p className="mt-4 text-gray-600">
            Loading inquiries...
        </p>
    ) : inquiries.length === 0 ? (
        <p className="mt-4 text-gray-600">
            You haven't received any inquiries yet.
        </p>
    ) : (
        <div className="mt-4 space-y-4">
            {inquiries.map((inquiry) => (
                <div
                    key={inquiry.id}
                    className="rounded-lg border p-4"
                >
                    <h3 className="font-bold text-gray-800">
                        {inquiry.property_title}
                    </h3>

                    <p className="mt-2 text-sm text-gray-600">
                        From: {inquiry.sender_name}
                    </p>

                    <p className="text-sm text-gray-600">
                        Email: {inquiry.sender_email}
                    </p>

                    <p className="mt-2 text-gray-700">
                        {inquiry.message}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        {new Date(inquiry.created_at).toLocaleString()}
                    </p>
                </div>
            ))}
        </div>
    )}
</div>
                </div>

            </div>
        </main>
    );
}
