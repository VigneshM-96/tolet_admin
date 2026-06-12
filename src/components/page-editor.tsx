import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Calendar, Eye, FileText, Loader2, Pencil, Save, User } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import EditorJSComponent from "./editorjs-block"
export interface EditorJSData {
    time: number
    blocks: Array<{ id: string; type: string; data: any }>
    version: string
}
interface PageEditorProps {
    pageType: string
    pageData?: {
        id?: number
        title?: string
        content?: string
        status?: string
        slug?: string
        metaTitle?: string
        metaDescription?: string
    }
    backUrl: string
    isEditing?: boolean
}

export function PageEditor({ pageType, pageData, backUrl, isEditing = false }: PageEditorProps) {
    const [content, setContent] = useState<EditorJSData | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        title: pageData?.title || "",
        content: pageData?.content || "",
        status: pageData?.status || "draft",
        slug: pageData?.slug || "",
        metaTitle: pageData?.metaTitle || "",
        metaDescription: pageData?.metaDescription || "",
    })

    const [isPreview, setIsPreview] = useState(false)

    const handleInputChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))

        if (field === "title" && !isEditing) {
            const slug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "")
            setFormData((prev) => ({ ...prev, slug }))
        }
    }

    const handleSave = async (status: string) => {
        console.log(status)
        console.log(backUrl)
        setIsLoading(true)
        navigate('/')
    }

    const pageTypeLabels: Record<string, string> = {
        about: "About",
        privacy: "Privacy Policy",
        faq: "FAQ",
        terms: "Terms & Conditions",
    }

    return (
        <div className="space-y-6 w-full">
            <div className="flex items-center justify-end gap-4">
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setIsPreview(!isPreview)} disabled={isLoading}>
                        {isPreview ? <Pencil className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                        {isPreview ? "Edit" : "Preview"}
                    </Button>
                    <Button variant="outline" onClick={() => handleSave("draft")} disabled={isLoading}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Draft
                    </Button>
                    <Button onClick={() => handleSave("published")} disabled={isLoading}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Publish
                    </Button>
                </div>
            </div>

            {isPreview ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Preview</CardTitle>
                        <CardDescription>This is how your content will appear to visitors</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h1 className="text-4xl font-bold mb-4">{formData.title || "Untitled Page"}</h1>
                            <div className="prose max-w-none">
                                {formData.content ? (
                                    <div className="whitespace-pre-wrap">{formData.content}</div>
                                ) : (
                                    <p className="text-muted-foreground italic">No content yet...</p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Content</CardTitle>
                                <CardDescription>Main content for your {pageTypeLabels[pageType].toLowerCase()} page</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Page Title</Label>
                                    <Input
                                        id="title"
                                        placeholder={`Enter ${pageTypeLabels[pageType].toLowerCase()} title...`}
                                        value={formData.title}
                                        onChange={(e) => handleInputChange("title", e.target.value)}
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="content">Content</Label>
                                   <div className="border rounded-lg overflow-hidden">
                            <EditorJSComponent
                                initialData={content}
                                onSave={(data: EditorJSData) => setContent(data)}
                                placeholder="Start writing your blog content..."
                                editorId="blog-editor"
                            />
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
                                    <Input
                                        id="metaTitle"
                                        placeholder="SEO title for search engines..."
                                        value={formData.metaTitle}
                                        onChange={(e) => handleInputChange("metaTitle", e.target.value)}
                                        disabled={isLoading}
                                    />
                                    <p className="text-sm text-muted-foreground">{formData.metaTitle.length}/60 characters</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="metaDescription">Meta Description</Label>
                                    <Textarea
                                        id="metaDescription"
                                        placeholder="Brief description for search results..."
                                        className="min-h-[100px]"
                                        value={formData.metaDescription}
                                        onChange={(e) => handleInputChange("metaDescription", e.target.value)}
                                        disabled={isLoading}
                                    />
                                    <p className="text-sm text-muted-foreground">{formData.metaDescription.length}/160 characters</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Page Settings</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(value) => handleInputChange("status", value)}
                                        disabled={isLoading}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="published">Published</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="slug">URL Slug</Label>
                                    <Input
                                        id="slug"
                                        placeholder="page-url-slug"
                                        value={formData.slug}
                                        onChange={(e) => handleInputChange("slug", e.target.value)}
                                        disabled={isLoading}
                                    />
                                    <p className="text-sm text-muted-foreground">URL: /site/{formData.slug || "page-slug"}</p>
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
                                    <span className="text-sm">Type: {pageTypeLabels[pageType]}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant={formData.status === "published" ? "default" : "secondary"}>{formData.status}</Badge>
                                </div>
                                <Separator />
                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        <span>Created: {isEditing ? "Jan 15, 2024" : "Now"}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4" />
                                        <span>Author: Admin</span>
                                    </div>
                                    {isEditing && (
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            <span>Modified: Jan 15, 2024</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start bg-transparent"
                                    onClick={() => handleSave("draft")}
                                    disabled={isLoading}
                                >
                                    <Save className="mr-2 h-4 w-4" />
                                    Save as Draft
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start bg-transparent"
                                    onClick={() => setIsPreview(true)}
                                    disabled={isLoading}
                                >
                                    <Eye className="mr-2 h-4 w-4" />
                                    Preview Page
                                </Button>
                                {isEditing && (
                                    <Button variant="outline" className="w-full justify-start bg-transparent">
                                        <FileText className="mr-2 h-4 w-4" />
                                        View Live Page
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    )
}
