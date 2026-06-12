import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Calendar, Eye, FileText, Loader2, Save, User } from "lucide-react"

interface PageEditorSkeletonProps {
    pageType?: "about" | "privacy" | "faq" | "terms"
}

export function PageEditorSkeleton({ pageType = "about" }: PageEditorSkeletonProps) {
    const pageTypeLabels: Record<string, string> = {
        about: "About",
        privacy: "Privacy Policy",
        faq: "FAQ",
        terms: "Terms & Conditions",
    }

    return (
        <div className="space-y-6 w-full" aria-busy aria-live="polite">
            <div className="flex items-center justify-end gap-4">
                <div className="flex items-center gap-2">
                    <Button variant="outline" disabled>
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                    </Button>
                    <Button variant="outline" disabled>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Save Draft
                    </Button>
                    <Button disabled>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Publish
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Content</CardTitle>
                            <CardDescription>
                                Main content for your {pageTypeLabels[pageType].toLowerCase()} page
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Page Title</Label>
                                <Skeleton className="h-10 w-full rounded-md" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="content">Content</Label>
                                <div className="border rounded-lg overflow-hidden">
                                    <div className="p-4 space-y-3">
                                        <Skeleton className="h-6 w-1/3" />
                                        <Skeleton className="h-4 w-3/4" />
                                        <Skeleton className="h-4 w-2/3" />
                                        <Skeleton className="h-72 w-full rounded-md" />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>SEO Settings</CardTitle>
                            <CardDescription>Optimize your page for search engines</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="metaTitle">Meta Title</Label>
                                <Skeleton className="h-10 w-full rounded-md" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="metaDescription">Meta Description</Label>
                                <Skeleton className="h-24 w-full rounded-md" />
                                <Skeleton className="h-4 w-40" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Page Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Skeleton className="h-10 w-full rounded-md" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="slug">URL Slug</Label>
                                <Skeleton className="h-10 w-full rounded-md" />
                                <Skeleton className="h-4 w-48" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Page Info</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="pointer-events-none">
                                    <Skeleton className="h-4 w-16" />
                                </Badge>
                            </div>
                            <Separator />
                            <div className="space-y-2 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    <Skeleton className="h-4 w-28" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    <Skeleton className="h-4 w-24" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    <Skeleton className="h-4 w-32" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button variant="outline" className="w-full justify-start bg-transparent" disabled>
                                <Save className="mr-2 h-4 w-4" />
                                <Skeleton className="h-4 w-24" />
                            </Button>
                            <Button variant="outline" className="w-full justify-start bg-transparent" disabled>
                                <Eye className="mr-2 h-4 w-4" />
                                <Skeleton className="h-4 w-24" />
                            </Button>
                            <Button variant="outline" className="w-full justify-start bg-transparent" disabled>
                                <FileText className="mr-2 h-4 w-4" />
                                <Skeleton className="h-4 w-28" />
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
