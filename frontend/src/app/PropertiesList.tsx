
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Property } from "@/lib/api";

const API_BASE_URL = "http://localhost:3000";

export default function PropertiesList() {
    const [properties, setProperties] = useState<Property[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchCity, setSearchCity] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [minPrice, setMinPrice] = useState("");
const [maxPrice, setMaxPrice] = useState("");
const [appliedMinPrice, setAppliedMinPrice] = useState("");
const [appliedMaxPrice, setAppliedMaxPrice] = useState("");
const [propertyType, setPropertyType] = useState("");
const [bedrooms, setBedrooms] = useState("");
const [sortBy, setSortBy] = useState("newest");
const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
    useEffect(() => {
        async function fetchProperties() {
            setLoading(true);
            setError("");

            try {
               const params = new URLSearchParams();
               params.append("sortBy", sortBy);
               params.append("page", String(currentPage));
               params.append("limit", "10");
               if (propertyType) {
    params.append("property_type", propertyType);
}

if (bedrooms) {
    params.append("bedrooms", bedrooms);
}

if (searchCity) {
    params.append("city", searchCity);
}

if (appliedMinPrice) {
    params.append("minPrice", appliedMinPrice);
}

if (appliedMaxPrice) {
    params.append("maxPrice", appliedMaxPrice);
}
const url = `${API_BASE_URL}/api/properties?${params.toString()}`;

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Failed to fetch properties");
                }

                const data = await response.json();
                setTotalPages(data.pagination.totalPages || 1);
                setProperties(data.properties);
            } catch {
                setError("Unable to load properties. Please check the backend server.");
            } finally {
                setLoading(false);
            }
        }

        fetchProperties();
}, [searchCity, appliedMinPrice, appliedMaxPrice, propertyType, bedrooms, sortBy, currentPage]);

   function handleSearch() {
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
        setError("Minimum budget cannot exceed maximum budget.");
        return;
    }
setError("");
setCurrentPage(1);
setSearchCity(searchTerm.trim());
setAppliedMinPrice(minPrice);
setAppliedMaxPrice(maxPrice);
}

    return (
        <>
            <div className="mb-8 flex max-w-4xl flex-wrap gap-3">
    <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
        }}
        placeholder="Search by city or locality..."
        className="min-w-48 flex-1 rounded-lg border border-gray-300 px-4 py-3"
    />

    <input
        type="number"
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
        placeholder="Min budget (₹)"
        className="w-44 rounded-lg border border-gray-300 px-4 py-3"
    />

    <input
        type="number"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        placeholder="Max budget (₹)"
        className="w-44 rounded-lg border border-gray-300 px-4 py-3"
    />

    <select
    value={propertyType}
    onChange={(e) => {
    setPropertyType(e.target.value);
    setCurrentPage(1);
}}
    className="rounded-lg border border-gray-300 px-4 py-3"
>
    <option value="">All Property Types</option>
    <option value="Apartment">Apartment</option>
    <option value="Villa">Villa</option>
    <option value="Plot">Plot</option>
    <option value="House">House</option>
    <option value="Commercial">Commercial</option>
</select>

<select
    value={bedrooms}
   onChange={(e) => {
    setBedrooms(e.target.value);
    setCurrentPage(1);
}}
    className="rounded-lg border border-gray-300 px-4 py-3"
>
    <option value="">Any Bedrooms</option>
    <option value="1">1 BHK</option>
    <option value="2">2 BHK</option>
    <option value="3">3 BHK</option>
    <option value="4">4 BHK</option>
    <option value="5">5 BHK</option>
</select>

<select
    value={sortBy}
   onChange={(e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
}}
    className="rounded-lg border border-gray-300 px-4 py-3"
>
    <option value="newest">Newest First</option>
    <option value="oldest">Oldest First</option>
    <option value="price_asc">Price: Low to High</option>
    <option value="price_desc">Price: High to Low</option>
</select> 

    <button
        onClick={handleSearch}
        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
    >
        Search
    </button>
</div>

            {loading && <p>Loading properties...</p>}

            {error && <p className="text-red-600">{error}</p>}

            {!loading && !error && properties.length === 0 && (
                <p className="text-gray-600">No properties found.</p>
            )}

            {!loading && !error && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {properties.map((property) => (
                        <Link
                            href={`/properties/${property.id}`}
                            key={property.id}
                            className="block overflow-hidden rounded-lg bg-white shadow transition hover:-translate-y-1 hover:shadow-lg"
                        >
                         <div className="h-48 overflow-hidden bg-gray-200">
  <img
    src={
        property.image_url
            ? `http://localhost:3000${property.image_url}`
            : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"
    }
    alt={property.title}
    className="h-full w-full object-cover transition duration-300 hover:scale-105"
/>
</div>

                            <div className="p-5">
                                <h3 className="text-xl font-bold text-gray-800">
                                    {property.title}
                                </h3>

                                <p className="mt-2 text-gray-600">
                                    {property.locality}, {property.city}
                                </p>

                                <p className="mt-3 text-xl font-bold text-blue-600">
                                    ₹{Number(property.price).toLocaleString("en-IN")}
                                </p>

                                <p className="mt-3 text-sm text-gray-600">
                                    {property.bedrooms} Bedrooms | {property.bathrooms} Bathrooms
                                </p>

                                <p className="mt-2 text-sm text-gray-600">
                                    {property.area_sqft} sq.ft.
                                </p>

                                <p className="mt-2 text-sm text-gray-700">
                                    {property.listing_type} · {property.property_type}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
                
            )}
            

            {!loading && !error && totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:bg-gray-300"
                    >
                        Previous
                    </button>

                    <span className="font-medium">
                        Page {currentPage} of {totalPages}
                    </span>

                    <button
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:bg-gray-300"
                    >
                        Next
                    </button>
                </div>
            )}
        </>
    );
}
