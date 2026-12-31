const API_BASE_URL = "http://localhost:3000";

export interface Property {
    id: string;
    title: string;
    description: string;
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

export async function getProperties(): Promise<Property[]> {
    const response = await fetch(
        `${API_BASE_URL}/api/properties`,
        {
            cache: "no-store"
        }
    );

    if (!response.ok) {
        throw new Error("Failed to fetch properties");
    }

    const data = await response.json();

    return data.properties;
}
export async function refreshAccessToken(): Promise<string | null> {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/auth/refresh`,
            {
                method: "POST",
                credentials: "include"
            }
        );

        if (!response.ok) {
            return null;
        }

        const data = await response.json();

        localStorage.setItem("accessToken", data.accessToken);

        return data.accessToken;

    } catch (error) {
        console.error("Token refresh failed:", error);
        return null;
    }
}
export async function authenticatedFetch(
    url: string,
    options: RequestInit = {}
): Promise<Response> {
    let token = localStorage.getItem("accessToken");

    const makeRequest = (accessToken: string | null) => {
        const headers = new Headers(options.headers);

        if (accessToken) {
            headers.set("Authorization", `Bearer ${accessToken}`);
        }

        return fetch(url, {
            ...options,
            headers,
            credentials: "include"
        });
    };

    let response = await makeRequest(token);

    if (response.status === 401) {
        token = await refreshAccessToken();

        if (!token) {
            localStorage.removeItem("accessToken");
            window.location.href = "/login";
            return response;
        }

        response = await makeRequest(token);
    }

    return response;
}