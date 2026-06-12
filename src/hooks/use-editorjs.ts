import * as React from "react";

export type EditorJSData = {
    time: number;
    blocks: Array<{ id?: string; type: string; data: any }>;
    version?: string;
};

export function parseEditorJson(json?: string | null): EditorJSData {
    if (!json) return { time: Date.now(), blocks: [] };
    try {
        const parsed = JSON.parse(json);
        return parsed && Array.isArray(parsed.blocks)
            ? parsed
            : { time: Date.now(), blocks: [] };
    } catch {
        return { time: Date.now(), blocks: [] };
    }
}

export function stringifyEditor(data: EditorJSData): string {
    return JSON.stringify(data ?? { time: Date.now(), blocks: [] });
}

export function useEditorJsValue(initialJson?: string | null) {
    const [value, setValue] = React.useState<EditorJSData>(() =>
        parseEditorJson(initialJson)
    );
    return { value, setValue, toJson: () => stringifyEditor(value) };
}
