import { EditorJsPreview } from "@/components/editor-preview"; // <-- your existing previewer
import { useGetPrivacyPolicyInfoQuery } from "@/redux/store/endpoints/public/generalEndpoints";
import * as React from "react";

type EJData = { time?: number; blocks: Array<{ type: string; data: any }>; version?: string };

const toEditorData = (val: unknown): EJData | null => {
    if (!val) return null;
    try {
        const obj = typeof val === "string" ? JSON.parse(val) : val;
        if (obj && typeof obj === "object" && Array.isArray((obj as any).blocks)) {
            return obj as EJData;
        }
        return null;
    } catch {
        return null;
    }
};

export default function PrivacyPolicyPage() {
    const { data: privacyData, isFetching, isError, refetch } = useGetPrivacyPolicyInfoQuery();

    const ejData = React.useMemo(
        () => toEditorData(privacyData?.data?.desc) ?? { time: Date.now(), blocks: [] },
        [privacyData?.data?.desc]
    );

    return (
        <div className="p-4 sm:p-8 lg:p-16 space-y-6 sm:space-y-10">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-center text-2xl sm:text-3xl font-bold">
                    {privacyData?.data?.title || "Privacy Policy"}
                </h1>
            </div>

            <section className="editorjs-content max-w-7xl mx-auto p-4 sm:p-8 lg:p-12 bg-white border rounded-md shadow-sm">
                {isFetching ? (
                    <p className="text-sm text-muted-foreground">Loading…</p>
                ) : isError ? (
                    <div className="text-sm">
                        Failed to load.{" "}
                        <button className="underline" onClick={() => refetch()}>
                            Retry
                        </button>
                    </div>
                ) : ejData.blocks.length ? (
                    <EditorJsPreview blocks={ejData.blocks} withToc />
                ) : (
                    <p className="text-sm text-muted-foreground italic">No content yet…</p>
                )}
            </section>
        </div>
    );
}
