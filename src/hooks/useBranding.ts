import { useEffect, useState } from "react";

export interface Branding {
    logoUrl: string;
    siteName?: string;
    slogan?: string;
}

export default function useBranding(): Branding | null {
    const [branding, setBranding] = useState<Branding | null>(null);

    useEffect(() => {
        async function fetchBranding() {
            try {
                const response = await fetch("/api/branding");
                if (!response.ok) throw new Error("Failed to fetch branding");

                const data: Branding = await response.json();
                setBranding(data);
            } catch (error) {
                console.error("Error loading branding:", error);
            }
        }

        fetchBranding();
    }, []);

    return branding;
}
