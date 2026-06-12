
export default function EditorSkeleton() {
    return (
        <div className="w-full animate-pulse">
            <div className="w-full px-1 py-3 flex items-center gap-3">
                <div className="h-10 w-full bg-muted rounded-md" />
                <div className="ml-auto flex items-center gap-2">
                    <div className="h-10 w-20 bg-muted rounded-md" />
                    <div className="h-10 w-24 bg-muted rounded-md" />
                </div>
            </div>

            <div className="w-full">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-6 w-full">
                    <section className="lg:col-span-7 xl:col-span-6 space-y-3 w-full">
                        <div className="border rounded-lg min-h-[60vh] w-full p-4 space-y-3">
                            <div className="h-4 w-3/4 bg-muted rounded" />
                            <div className="h-4 w-1/2 bg-muted rounded" />
                            <div className="h-4 w-full bg-muted rounded" />
                            <div className="h-4 w-5/6 bg-muted rounded" />
                            <div className="h-4 w-2/3 bg-muted rounded" />
                            <div className="h-4 w-3/5 bg-muted rounded" />
                        </div>
                    </section>

                    <aside className="lg:col-span-5 xl:col-span-6 h-full">
                        <div className="lg:sticky lg:top-20 space-y-3">
                            <div className="border rounded-lg p-4 space-y-3">
                                <div className="h-5 w-1/3 bg-muted rounded" />
                                <div className="h-8 w-3/4 bg-muted rounded" />
                                <div className="space-y-2 pt-2">
                                    <div className="h-4 w-full bg-muted rounded" />
                                    <div className="h-4 w-5/6 bg-muted rounded" />
                                    <div className="h-4 w-4/5 bg-muted rounded" />
                                    <div className="h-4 w-2/3 bg-muted rounded" />
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
