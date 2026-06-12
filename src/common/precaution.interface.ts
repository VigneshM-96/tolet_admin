export type EditorBlock =
    | { type: "paragraph"; data: { text: string } }
    | { type: "header"; data: { text: string; level?: 1 | 2 | 3 | 4 | 5 | 6 } }
    | { type: "list"; data: { style: "ordered" | "unordered"; items: string[] } }
    | { type: "table"; data: { content: string[][] } }
    | { type: "delimiter"; data: {} }
    | { type: "quote"; data: { text: string; caption?: string; alignment?: "left" | "center" } }
    | { type: "warning"; data: { title?: string; message?: string } }
    | { type: "checklist"; data: { items: { text: string; checked: boolean }[] } }
    | { type: "code"; data: { code: string } }
    | { type: "image"; data: { file?: { url: string }; url?: string; caption?: string; withBorder?: boolean; stretched?: boolean; withBackground?: boolean } }
    | { type: "embed"; data: { service: string; source: string; embed: string; width?: number; height?: number; caption?: string } }
    | { type: "linkTool"; data: { link: string; meta?: { title?: string; site_name?: string; description?: string; image?: { url?: string } } } };

export interface EditorOutput {
    time?: number;
    blocks: EditorBlock[];
    version?: string;
}


export interface Precaution {
    _id: string;
    title: string;
    desc: string | EditorOutput;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateOrUpdatePrecautionDTO {
    title?: string;
    desc?: string;
}
