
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

                if (propertyType) params.append("property_type", propertyType);
                if (bedrooms) params.append("bedrooms", bedrooms);
                if (searchCity) params.append("city", searchCity);
                if (appliedMinPrice) params.append("minPrice", appliedMinPrice);
                if (appliedMaxPrice) params.append("maxPrice", appliedMaxPrice);

                const response = await fetch(
                    `${API_BASE_URL}/api/properties?${params.toString()}`
                );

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
    }, [
        searchCity,
        appliedMinPrice,
        appliedMaxPrice,
        propertyType,
        bedrooms,
        sortBy,
        currentPage
    ]);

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

    const filterClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    return (
        <>
            {/* Search and Filters */}
            <div className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm md:p-7">
                <div className="mb-5">
                    <h3 className="text-lg font-bold text-slate-900">
                        Find your ideal property
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Search and filter properties based on your preferences.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleSearch();
                        }}
                        placeholder="City or locality"
                        className={filterClass}
                    />

                    <input
                        type="number"
                        min="0"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder="Minimum budget (₹)"
                        className={filterClass}
                    />

                    <input
                        type="number"
                        min="0"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder="Maximum budget (₹)"
                        className={filterClass}
                    />

                    <select
                        value={propertyType}
                        onChange={(e) => {
                            setPropertyType(e.target.value);
                            setCurrentPage(1);
                        }}
                        className={filterClass}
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
                        className={filterClass}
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
                        className={filterClass}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                    <button
                        onClick={handleSearch}
                        className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
                    >
                        Search Properties
                    </button>

                    <button
                        onClick={() => {
                            setSearchTerm("");
                            setSearchCity("");
                            setMinPrice("");
                            setMaxPrice("");
                            setAppliedMinPrice("");
                            setAppliedMaxPrice("");
                            setPropertyType("");
                            setBedrooms("");
                            setSortBy("newest");
                            setCurrentPage(1);
                            setError("");
                        }}
                        className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            {/* Results */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-slate-900">
                    Available Properties
                </h3>
                <span className="text-sm text-slate-500">
                    Page {currentPage} of {totalPages}
                </span>
            </div>

            {loading && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center">
                    <p className="font-medium text-slate-600">
                        Loading properties...
                    </p>
                </div>
            )}

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    {error}
                </div>
            )}

            {!loading && !error && properties.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
                    <h3 className="text-xl font-bold text-slate-800">
                        No properties found
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                        Try changing your search or clearing the filters.
                    </p>
                </div>
            )}

            {!loading && !error && (
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {properties.map((property) => (
                        <Link
                            href={`/properties/${property.id}`}
                            key={property.id}
                            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                        >
                            <div className="relative h-56 overflow-hidden bg-slate-200">
                                <img
                                    src={
                                        property.image_url
                                            ? `${API_BASE_URL}${property.image_url}`
                                            : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"
                                    }
                                    alt={property.title}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />

                                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold capitalize text-blue-700 shadow">
                                    {property.listing_type}
                                </span>
                            </div>

                            <div className="p-5">
                                <p className="text-sm font-medium text-blue-600">
                                    {property.property_type}
                                </p>

                                <h3 className="mt-2 line-clamp-1 text-lg font-bold text-slate-900 transition group-hover:text-blue-700">
                                    {property.title}
                                </h3>

                                <p className="mt-2 line-clamp-1 text-sm text-slate-500">
                                    {property.locality}, {property.city}
                                </p>

                                <p className="mt-4 text-2xl font-extrabold text-slate-900">
                                    ₹{Number(property.price).toLocaleString("en-IN")}
                                </p>

                                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
                                    <span>{property.bedrooms} Bedrooms</span>
                                    <span>{property.bathrooms} Bathrooms</span>
                                    <span>{property.area_sqft} sq.ft.</span>
                                </div>

                                <div className="mt-5 flex items-center justify-between">
                                    <span className="text-sm font-semibold text-blue-700">
                                        View Details
                                    </span>
                                    <span className="text-lg text-blue-600 transition group-hover:translate-x-1">
                                        →
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {!loading && !error && totalPages > 1 && (
                <div className="mt-12 flex flex-wrap items-center justify-center gap-5">
                    <button
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="rounded-xl border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        ← Previous
                    </button>

                    <span className="text-sm font-semibold text-slate-600">
                        Page {currentPage} of {totalPages}
                    </span>

                    <button
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Next →
                    </button>
                </div>
            )}
        </>
    );
}
