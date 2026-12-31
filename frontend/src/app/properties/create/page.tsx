
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authenticatedFetch } from "@/lib/api";

const API_BASE_URL = "http://localhost:3000";

export default function CreatePropertyPage() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        property_type: "Apartment",
        listing_type: "sale",
        price: "",
        city: "",
        locality: "",
        address: "",
        bedrooms: "2",
        bathrooms: "2",
        area_sqft: ""
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
const [selectedImages, setSelectedImages] = useState<File[]>([]);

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


        setLoading(true);
        setMessage("");

      try {
    // Step 1: Create property
   const response = await authenticatedFetch(
    `${API_BASE_URL}/api/properties`,
    {
        method: "POST",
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
        throw new Error(data.message || "Failed to create property");
    }

    // Step 2: Upload image if selected
    if (selectedImages.length > 0) {
        const imageFormData = new FormData();

       selectedImages.forEach((image) => {
    imageFormData.append("images", image);
});
        imageFormData.append("property_id", data.property.id);

      const imageResponse = await authenticatedFetch(
    `${API_BASE_URL}/api/upload`,
    {
        method: "POST",
        body: imageFormData
    }
);

        const imageData = await imageResponse.json();

        if (!imageResponse.ok) {
            throw new Error(
                imageData.message || "Property created, but image upload failed."
            );
        }
    }

    setMessage("Property created successfully!");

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
    setLoading(false);
}
    }

    return (
        <main className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">

                <h1 className="mb-6 text-3xl font-bold text-gray-800">
                    Create Property Listing
                </h1>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="mb-2 block font-semibold">
                            Property Title
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border p-3"
                            placeholder="Example: 2BHK Apartment in Chennai"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-semibold">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            className="w-full rounded-lg border p-3"
                            placeholder="Describe your property..."
                        />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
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
                    </div>

                    <div>
                        <label className="mb-2 block font-semibold">
                            Price (₹)
                        </label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            min="1"
                            required
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block font-semibold">
                                City
                            </label>
                            <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border p-3"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block font-semibold">
                                Locality
                            </label>
                            <input
                                type="text"
                                name="locality"
                                value={formData.locality}
                                onChange={handleChange}
                                className="w-full rounded-lg border p-3"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block font-semibold">
                            Full Address
                        </label>
                        <input
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

<div>
    <label className="mb-2 block font-semibold">
        Property Images (Maximum 5)
    </label>

    <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) =>
            setSelectedImages(Array.from(e.target.files || []))
        }
        className="w-full rounded-lg border p-3"
    />

    <p className="mt-1 text-sm text-gray-500">
        Select up to 5 JPG, PNG or WebP images. Maximum 5 MB each.
    </p>
</div>

                    <div className="grid gap-5 md:grid-cols-3">
                        <div>
                            <label className="mb-2 block font-semibold">
                                Bedrooms
                            </label>
                            <input
                                type="number"
                                name="bedrooms"
                                value={formData.bedrooms}
                                onChange={handleChange}
                                min="0"
                                className="w-full rounded-lg border p-3"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block font-semibold">
                                Bathrooms
                            </label>
                            <input
                                type="number"
                                name="bathrooms"
                                value={formData.bathrooms}
                                onChange={handleChange}
                                min="0"
                                className="w-full rounded-lg border p-3"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block font-semibold">
                                Area (sq.ft)
                            </label>
                            <input
                                type="number"
                                name="area_sqft"
                                value={formData.area_sqft}
                                onChange={handleChange}
                                min="1"
                                required
                                className="w-full rounded-lg border p-3"
                            />
                        </div>
                    </div>

                    {message && (
                        <p className="font-semibold text-blue-600">
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? "Creating..." : "Create Property"}
                    </button>

                </form>
            </div>
        </main>
    );
}
