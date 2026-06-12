import * as React from "react";

type EJBlock = { type: string; data: any };

const toSafeHtml = (val: unknown): string => {
    if (typeof val !== "string") return "";
    const looksPlain = !/[<][a-zA-Z!/]/.test(val);
    return looksPlain ? val.replace(/\n/g, "<br/>") : val;
};

// Simple slug for heading anchors
const slugify = (s: string) =>
    (s || "")
        .toLowerCase()
        .replace(/<\/?[^>]+(>|$)/g, "") // strip tags if any
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");

type PreviewProps = {
    blocks: EJBlock[];
    withToc?: boolean; // show a table of contents based on H1–H6
};

export function EditorJsPreview({ blocks, withToc = true }: PreviewProps) {
    if (!Array.isArray(blocks) || blocks.length === 0) {
        return <p className="text-sm text-muted-foreground italic">No content yet…</p>;
    }

    // Collect headings for optional ToC
    const headings = React.useMemo(() => {
        return blocks
            .filter((b) => b.type === "header" && b.data?.text)
            .map((b) => {
                const level = Math.min(Math.max(Number(b.data?.level ?? 2), 1), 6);
                const text = String(b.data.text);
                return { level, text, id: slugify(text) };
            });
    }, [blocks]);

    // Different list styles per nesting depth for ORDERED lists
    const orderedStyleAtLevel = (level: number) => {
        switch (level % 6) {
            case 0: return "decimal";
            case 1: return "lower-alpha";
            case 2: return "lower-roman";
            case 3: return "upper-alpha";
            case 4: return "upper-roman";
            default: return "decimal-leading-zero";
        }
    };

    const renderList = (
        items: Array<string | any> = [],
        ordered = false,
        level = 0
    ): React.ReactElement => {
        const Tag = (ordered ? "ol" : "ul") as "ol" | "ul";
        const listStyleType = ordered ? orderedStyleAtLevel(level) : level > 0 ? "circle" : "disc";
        return (
            <Tag className="pl-5" style={{ listStyleType }}>
                {items.map((it, idx) => {
                    if (typeof it === "string") {
                        return (
                            <li
                                key={`${level}-${idx}`}
                                dangerouslySetInnerHTML={{ __html: toSafeHtml(it) }}
                            />
                        );
                    }
                    const inner =
                        typeof it?.content === "string"
                            ? it.content
                            : typeof it?.text === "string"
                                ? it.text
                                : "";
                    const children = Array.isArray(it?.items) ? it.items : [];
                    return (
                        <li key={`${level}-${idx}`}>
                            {!!inner && (
                                <div dangerouslySetInnerHTML={{ __html: toSafeHtml(inner) }} />
                            )}
                            {children.length > 0 && renderList(children, ordered, level + 1)}
                        </li>
                    );
                })}
            </Tag>
        );
    };

    const renderChecklist = (
        items: Array<{ text: string; checked?: boolean }> = []
    ) => {
        return (
            <ul className="pl-0 list-none space-y-1">
                {items.map((it, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                        <span
                            className={`mt-0.5 inline-block h-4 w-4 rounded-sm border ${it.checked ? "bg-primary" : "bg-background"}`}
                            aria-checked={!!it.checked}
                            role="checkbox"
                        />
                        <span dangerouslySetInnerHTML={{ __html: toSafeHtml(it.text) }} />
                    </li>
                ))}
            </ul>
        );
    };

    const renderTable = (content: { content?: string[][]; withHeadings?: boolean }) => {
        const rows: string[][] = content?.content || [];
        const withHeadings = !!content?.withHeadings && rows.length > 0;
        return (
            <div className="overflow-x-auto">
                <table className="min-w-full border border-border">
                    {withHeadings && (
                        <thead>
                            <tr>
                                {rows[0].map((cell, i) => (
                                    <th key={i} className="px-3 py-2 text-left border-b border-border">
                                        <span dangerouslySetInnerHTML={{ __html: toSafeHtml(cell) }} />
                                    </th>
                                ))}
                            </tr>
                        </thead>
                    )}
                    <tbody>
                        {rows.slice(withHeadings ? 1 : 0).map((row, rIdx) => (
                            <tr key={rIdx} className="border-b border-border">
                                {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-3 py-2 align-top">
                                        <span dangerouslySetInnerHTML={{ __html: toSafeHtml(cell) }} />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderBlock = (b: EJBlock, i: number) => {
        switch (b.type) {
            case "header": {
                const rawLevel = Number(b.data?.level ?? 2);
                const level = Math.min(Math.max(rawLevel, 1), 6);
                const tagName = `h${level}` as keyof React.JSX.IntrinsicElements;
                const text = b.data?.text || "";
                const id = slugify(text);
                return React.createElement(tagName, {
                    key: i,
                    id, // anchor for TOC
                    dangerouslySetInnerHTML: { __html: toSafeHtml(text) },
                });
            }

            case "paragraph":
                return (
                    <p key={i} dangerouslySetInnerHTML={{ __html: toSafeHtml(b.data?.text || "") }} />
                );

            case "list": {
                const ordered = b.data?.style === "ordered";
                return <div key={i}>{renderList(b.data?.items, ordered)}</div>;
            }

            case "nestedList": {
                const ordered = b.data?.style === "ordered";
                return <div key={i}>{renderList(b.data?.items, ordered)}</div>;
            }

            case "checklist":
                return <div key={i}>{renderChecklist(b.data?.items)}</div>;

            case "quote":
                return (
                    <blockquote key={i}>
                        <div dangerouslySetInnerHTML={{ __html: toSafeHtml(b.data?.text || "") }} />
                        {b.data?.caption && <cite className="block mt-1">{b.data.caption}</cite>}
                    </blockquote>
                );

            case "delimiter":
                return <hr key={i} />;

            case "image": {
                const url: string | undefined = b.data?.file?.url || b.data?.url;
                const caption = b.data?.caption;
                if (!url) return null;
                return (
                    <figure key={i}>
                        <img src={url} alt={caption || "image"} />
                        {caption && <figcaption className="text-sm">{caption}</figcaption>}
                    </figure>
                );
            }

            case "table":
                return <div key={i}>{renderTable(b.data)}</div>;

            default:
                return (
                    <pre key={i} className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
                        Unsupported block: {b.type}
                    </pre>
                );
        }
    };

    return (
        <div className="prose max-w-none">
            {withToc && headings.length > 1 && (
                <nav className="mb-4 border rounded-md p-3">
                    <p className="m-0 font-semibold">Contents</p>
                    <ul className="m-0 mt-2 pl-4 list-disc">
                        {headings.map((h, i) => (
                            <li key={i} className="mt-1" style={{ marginLeft: (h.level - 1) * 12 }}>
                                <a href={`#${h.id}`} className="no-underline hover:underline">
                                    <span dangerouslySetInnerHTML={{ __html: toSafeHtml(h.text) }} />
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}

            {blocks.map(renderBlock)}
        </div>
    );
}
