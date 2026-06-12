import { PageEditor } from "@/components/page-editor";
import { PageEditorSkeleton } from "@/components/page-skeleton-loader";
import { useEffect, useState } from "react";

export default function AboutManagement() {
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        setTimeout(() => {
            setLoading(false)
        }, 1000);
    }, [])

    if (loading) {
        return (
            <PageEditorSkeleton pageType={'about'} />
        );
    }

    return (
        <PageEditor pageType="about" backUrl="/" />
    );
}
