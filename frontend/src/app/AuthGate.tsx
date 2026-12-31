"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { refreshAccessToken } from "@/lib/api";

export default function AuthGate({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        async function checkAuthentication() {
            const token = localStorage.getItem("accessToken");

            if (token) {
                setChecking(false);
                return;
            }

            const newToken = await refreshAccessToken();

            if (newToken) {
                setChecking(false);
            } else {
                router.replace("/login");
            }
        }

        checkAuthentication();
    }, [router]);

    if (checking) {
        return (
            <p className="p-8 text-center">
                Checking authentication...
            </p>
        );
    }

    return <>{children}</>;
}