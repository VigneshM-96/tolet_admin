import { Button } from "@/components/ui/button";

export function InlineError({
    onRetry,
    message = "Failed to load. Please try again.",
}: { onRetry?: () => void; message?: string }) {
    return (
        <div className="w-full py-10 flex flex-col items-center justify-center gap-3">
            <p className="text-sm text-muted-foreground">{message}</p>
            {onRetry && (
                <Button variant="outline" size="sm" onClick={onRetry} className="text-xs">
                    Retry
                </Button>
            )}
        </div>
    );
}
