export function BlockQuote({
    text,
    caption,
    align = "left",
}: { text: string; caption?: string; align?: "left" | "center" }) {
    return (
        <figure className={`border-l-4 pl-4 italic my-4 ${align === "center" ? "text-center" : ""}`}>
            <blockquote
                className="[&_a]:underline"
                dangerouslySetInnerHTML={{ __html: text }}
            />
            {caption && <figcaption className="mt-2 text-sm text-muted-foreground">— {caption}</figcaption>}
        </figure>
    );
}
