import { Skeleton } from "@/components/ui/skeleton";

type TableSkeletonProps = {
    columns?: number; 
    rows?: number;
    dense?: boolean;
};

export function TableSkeleton({
    columns = 6,
    rows = 8,
    dense = false,
}: TableSkeletonProps) {
    const widthClasses = [
        "w-10", "w-20", "w-24", "w-16", "w-28", "w-12", "w-32", "w-14", "w-24", "w-20", "w-10",
    ];

    return (
        <div className="w-full rounded-md border">
            <div className="grid w-full border-b bg-muted/30"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                {Array.from({ length: columns }).map((_, i) => (
                    <div
                        key={`th-${i}`}
                        className={`px-3 ${dense ? "py-2" : "py-3"} flex items-center`}
                    >
                        <Skeleton className={`h-4 ${widthClasses[i % widthClasses.length]}`} />
                    </div>
                ))}
            </div>

            <div className="divide-y">
                {Array.from({ length: rows }).map((_, r) => (
                    <div
                        key={`tr-${r}`}
                        className="grid w-full"
                        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
                    >
                        {Array.from({ length: columns }).map((__, c) => (
                            <div
                                key={`td-${r}-${c}`}
                                className={`px-3 ${dense ? "py-2.5" : "py-3.5"} flex items-center gap-2`}
                            >
                                {c === 1 ? (
                                    <Skeleton className="h-10 w-10 rounded-md" />
                                ) : (
                                    <Skeleton className={`h-4 ${widthClasses[(c + r) % widthClasses.length]}`} />
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
