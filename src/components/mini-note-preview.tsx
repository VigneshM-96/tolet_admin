
type MiniNotePreviewProps = {
    html: string;
    className?: string;
};
//logs file updated
export function MiniNotePreview({ html, className = "" }: MiniNotePreviewProps) {
    return (
        <div
            className={`
                prose prose-sm max-w-full
                break-words overflow-hidden
                prose-img:max-w-full prose-img:h-auto
                prose-table:max-w-full prose-table:overflow-hidden
                ${className}
            `}
        >
            <div
                dangerouslySetInnerHTML={{
                    __html: html || "<em>Nothing to preview yet…</em>",
                }}
            />
        </div>
    );
}
