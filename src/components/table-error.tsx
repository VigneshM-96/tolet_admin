import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface TableErrorProps {
    message?: string;
    onRetry?: () => void;
}

export function TableError({
    message = "Failed to fetch data. Please try again.",
    onRetry,
}: TableErrorProps) {
    return (
        <div className="w-full py-10 flex flex-col items-center justify-center text-center space-y-3">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            <p className="text-sm text-muted-foreground">{message}</p>
            {onRetry && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onRetry}
                    className="text-xs"
                >
                    Retry
                </Button>
            )}
        </div>
    );
}
