"use client";

import { useState } from "react";
import { authenticatedFetch } from "@/lib/api";

const API_BASE_URL = "http://localhost:3000";

export default function InquiryForm({
    propertyId,
}: {
    propertyId: string;
}) {
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

      const token = localStorage.getItem("accessToken");

if (!token) {
    setFeedback("Please log in before sending an inquiry.");
    return;
}

        setLoading(true);
        setFeedback("");

        try {
        const response = await authenticatedFetch(
    `${API_BASE_URL}/api/inquiries`,
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            property_id: propertyId,
            message,
        }),
    }
);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to send inquiry.");
            }

            setFeedback("Your inquiry was sent successfully!");
            setMessage("");
        } catch (error) {
            setFeedback(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mt-10 rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-2xl font-bold text-gray-800">
                Interested in this property?
            </h2>

            <p className="mt-2 text-gray-600">
                Send an inquiry to the property owner.
            </p>

            <form onSubmit={handleSubmit} className="mt-5">
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message..."
                    required
                    maxLength={1000}
                    rows={5}
                    className="w-full rounded-lg border border-gray-300 p-4 outline-none focus:border-blue-500"
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-4 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {loading ? "Sending..." : "Send Inquiry"}
                </button>

                {feedback && (
                    <p className="mt-4 text-sm text-gray-700">
                        {feedback}
                    </p>
                )}
            </form>
        </div>
    );
}