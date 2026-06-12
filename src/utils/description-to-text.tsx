export const extractDescText = (desc?: string): string => {
    try {
        const obj = desc ? JSON.parse(desc) : null;
        const blocks = Array.isArray(obj?.blocks) ? obj.blocks : [];
        const text = blocks
            .map((b: any) => {
                if (b?.data?.text) return String(b.data.text);
                if (Array.isArray(b?.data?.items)) {
                    return b.data.items.map((it: any) => String(it?.content ?? "")).join(" ");
                }
                return "";
            })
            .join(" ");
        return text.toLowerCase();
    } catch {
        return (desc ?? "").toLowerCase();
    }
};