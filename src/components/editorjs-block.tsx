import type EditorJS from "@editorjs/editorjs";
import type { ToolConstructable } from "@editorjs/editorjs";
import { useEffect, useRef, useState } from "react";

type EditorInstance = EditorJS & { render: (data: any) => Promise<void> };

interface Props {
    initialData?: any;
    dataVersion?: string | number;
    onSave: (data: any) => void;
    placeholder?: string;
    editorId?: string;
    readOnly?: boolean;
    isFullHeight?: boolean;
}

export default function EditorJSComponent({
    initialData,
    dataVersion,
    onSave,
    placeholder = "Start writing...",
    editorId = "editorjs",
    readOnly = false,
    isFullHeight = false,
}: Props) {
    const editorRef = useRef<EditorInstance | null>(null);
    const [isReady, setIsReady] = useState(false);
    const applyingRef = useRef(false);

    const loadTools = async () => {
        const tools: Record<string, any> = {};

        const tryAdd = async (
            key: string,
            importer: () => Promise<{ default: any }>,
            cfg?: any,
            inlineToolbar = true
        ) => {
            try {
                const mod = await importer();
                tools[key] = {
                    class: (mod as any).default as unknown as ToolConstructable,
                    inlineToolbar,
                    config: cfg,
                };
            } catch (e) {
            }
        };

        await Promise.all([
            tryAdd("paragraph", () => import("@editorjs/paragraph")),
            tryAdd("header", () => import("@editorjs/header"), {
                levels: [1, 2, 3, 4, 5, 6],
                defaultLevel: 3,
            }),
            tryAdd("list", () => import("@editorjs/list"), { defaultStyle: "unordered" }),
            tryAdd("nestedList", () => import("@editorjs/nested-list")),
            tryAdd("underline", () => import("@editorjs/underline")),
        ]);

        if (!tools.paragraph) {
            const mod = await import("@editorjs/paragraph");
            tools.paragraph = {
                class: (mod as any).default as ToolConstructable,
                inlineToolbar: true,
            };
        }

        return tools;
    };

    useEffect(() => {
        let mounted = true;

        const init = async () => {
            if (typeof window === "undefined" || editorRef.current) return;

            try {
                const [{ default: EditorJS }, tools] = await Promise.all([
                    import("@editorjs/editorjs"),
                    loadTools(),
                ]);
                if (!mounted) return;

                const instance = new EditorJS({
                    holder: editorId,
                    placeholder,
                    readOnly,
                    minHeight: 0,
                    tools,
                    onReady: async () => {
                        if (!mounted) return;
                        setIsReady(true);
                        if (initialData) {
                            applyingRef.current = true;
                            try {
                                await (instance as EditorInstance).render(initialData);
                            } finally {
                                applyingRef.current = false;
                            }
                        }
                    },
                    onChange: async () => {
                        if (!mounted || applyingRef.current) return;
                        const saved = await instance.save();
                        onSave(saved);
                    },
                }) as EditorInstance;

                editorRef.current = instance;
            } catch (e) {
                console.error("[EditorJS] init failed:", e);
            }
        };

        void init();

        return () => {
            mounted = false;
            if (editorRef.current) {
                editorRef.current.destroy();
                editorRef.current = null;
            }
        };
    }, [editorId, placeholder, readOnly]);

    useEffect(() => {
        if (!isReady || !editorRef.current) return;
        if (typeof dataVersion === "undefined") return;
        if (!initialData) return;

        applyingRef.current = true;
        editorRef.current
            .render(initialData)
            .catch((e) => console.error("[EditorJS] render error:", e))
            .finally(() => {
                applyingRef.current = false;
            });
    }, [dataVersion, isReady]);

    return (
        <div className={`editorjs-container w-full ${isFullHeight ? "pl-6 py-20" : "p-4"}`}>
            <div id={editorId} />
        </div>
    );
}
