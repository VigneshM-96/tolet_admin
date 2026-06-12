export function CodeBlock({ code }: { code: string }) {
    return (
        <pre className="rounded-md bg-muted p-4 overflow-auto text-sm leading-relaxed">
            <code>{code}</code>
        </pre>
    );
}