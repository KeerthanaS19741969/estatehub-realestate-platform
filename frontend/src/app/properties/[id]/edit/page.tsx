
"use client";
import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { authenticatedFetch } from "@/lib/api";

const API_BASE_URL = "http://localhost:3000";

interface Property {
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
}

function EditPropertyContent() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [formData, setFormData] = useState<Property>({
        title: "",
        description: "",
        property_type: "Apartment",
        listing_type: "sale",
        price: 0,
        city: "",
        locality: "",
        address: "",
        bedrooms: 0,
        bathrooms: 0,
        area_sqft: 0
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        async function fetchProperty() {

            try {
                const response = await authenticatedFetch(
    `${API_BASE_URL}/api/properties/${id}`
);

                if (!response.ok) {
                    throw new Error("Unable to load property");
                }

                const data = await response.json();
                setFormData(data.property);

            } catch {
                setMessage("Unable to load property details.");
            } finally {
                setLoading(false);
            }
        }

        fetchProperty();
    }, [id, router]);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        

        setSaving(true);
        setMessage("");

        try {
           const response = await authenticatedFetch(
    `${API_BASE_URL}/api/properties/${id}`,
    {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            ...formData,
            price: Number(formData.price),
            bedrooms: Number(formData.bedrooms),
            bathrooms: Number(formData.bathrooms),
            area_sqft: Number(formData.area_sqft)
        })
    }
);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update property");
            }

            setMessage("Property updated successfully!");

            setTimeout(() => {
                router.push("/dashboard");
            }, 1500);

        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <p className="p-8 text-center">Loading property...</p>;
    }

    return (
        <main className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">

                <h1 className="mb-6 text-3xl font-bold text-gray-800">
                    Edit Property
                </h1>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {Object.entries({
                        title: "Property Title",
                        description: "Description",
                        price: "Price",
                        city: "City",
                        locality: "Locality",
                        address: "Full Address",
                        bedrooms: "Bedrooms",
                        bathrooms: "Bathrooms",
                        area_sqft: "Area (sq.ft)"
                    }).map(([name, label]) => (
                        <div key={name}>
                            <label className="mb-2 block font-semibold">
                                {label}
                            </label>

                            {name === "description" ? (
                                <textarea
                                    name={name}
                                    value={String(formData[name as keyof Property] ?? "")}
                                    onChange={handleChange}
                                    rows={4}
                                    className="w-full rounded-lg border p-3"
                                />
                            ) : (
                                <input
                                    type={["price", "bedrooms", "bathrooms", "area_sqft"].includes(name) ? "number" : "text"}
                                    name={name}
                                    value={String(formData[name as keyof Property] ?? "")}
                                    onChange={handleChange}
                                    required={["title", "price", "city", "area_sqft"].includes(name)}
                                    min={["price", "bedrooms", "bathrooms", "area_sqft"].includes(name) ? "0" : undefined}
                                    className="w-full rounded-lg border p-3"
                                />
                            )}
                        </div>
                    ))}

                    <div>
                        <label className="mb-2 block font-semibold">
                            Property Type
                        </label>
                        <select
                            name="property_type"
                            value={formData.property_type}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3"
                        >
                            <option value="Apartment">Apartment</option>
                            <option value="Villa">Villa</option>
                            <option value="Plot">Plot</option>
                            <option value="Independent House">Independent House</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-semibold">
                            Listing Type
                        </label>
                        <select
                            name="listing_type"
                            value={formData.listing_type}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3"
                        >
                            <option value="sale">For Sale</option>
                            <option value="rent">For Rent</option>
                        </select>
                    </div>

                    {message && (
                        <p className="font-semibold text-blue-600">
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? "Updating..." : "Update Property"}
                    </button>

                </form>
            </div>
        </main>
    );
}
export default function EditPropertyPage() {
    return (
        <Suspense fallback={<p className="p-8">Loading edit form...</p>}>
            <EditPropertyContent />
        </Suspense>
    );
}
