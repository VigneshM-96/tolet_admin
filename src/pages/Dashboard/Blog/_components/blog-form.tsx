import JoditEditor from "jodit-react";
import { Eye } from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  useAddBlogMutation,
  useUpdateBlogMutation,
} from "@/redux/store/endpoints/blogEndpoints";
import {
  defaultScheduleValue,
  resolveBlogCoverUrl,
  toLocalInputValue,
} from "@/utils/blog";
import { showSubmittedData } from "@/utils/show-submitted-data";
import BlogCategoryCombobox from "./blog-category-field";
import BlogFaqField from "./blog-faq-field";
import BlogPhotoUploader from "./blog-image-uploader";
import BlogKeywordsField from "./blog-keywords-field";
import BlogTocPreview from "./blog-toc-preview";
import BlogScheduleField from "./blog-schedule-field";
import BlogPreview from "./blog-preview";
import BlogUrlField from "./blog-url-input";
import { ImageField } from "./image-field";
import type { BlogFaq, BlogStatus } from "@/common/blog.interface";

type BlogFormMode = "create" | "edit";

export interface BlogInitialData {
  id?: string;
  blogTitle?: string;
  description?: string;
  coverImg?: string;
  blogUrl?: string;
  category?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  faqs?: BlogFaq[];
  status?: BlogStatus;
  publishedAt?: string | null;
}

interface BlogFormProps {
  mode?: BlogFormMode;
  initialData?: BlogInitialData;
  onCancel?: () => void;
  onSuccess?: () => void;
}

interface FieldWrapperProps {
  label: string;
  hint?: string;
  children: ReactNode;
}

function FieldWrapper({ label, hint, children }: FieldWrapperProps) {
  return (
    <div className="space-y-2">
      <div>
        <label className="text-sm font-medium text-slate-800">{label}</label>
        {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

interface TextFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function TextField({ value, onChange, placeholder }: TextFieldProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-11 w-full rounded-md border border-gray-300/60 bg-white px-4 text-sm shadow-xs outline-none transition focus:border-primary"
    />
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function BlogForm({
  mode = "create",
  initialData,
  onCancel,
  onSuccess,
}: BlogFormProps) {
  const editor = useRef(null);
  const isEdit = mode === "edit";

  const [blogTitle, setBlogTitle] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [faqs, setFaqs] = useState<BlogFaq[]>([]);
  const [status, setStatus] = useState<BlogStatus>("published");
  const [publishAt, setPublishAt] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [blogUrl, setBlogUrl] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [blogImagePreview, setBlogImagePreview] = useState("");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [isSlugAvailable, setIsSlugAvailable] = useState(isEdit);
  const [isSlugChecking, setIsSlugChecking] = useState(false);
  const [isSlugValid, setIsSlugValid] = useState(true);

  const [addBlog, { isLoading: isAdding }] = useAddBlogMutation();
  const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();

  const isLoading = isAdding || isUpdating;

  useEffect(() => {
    const nextTitle = initialData?.blogTitle ?? "";
    const nextMetaTitle = initialData?.metaTitle ?? "";
    const nextMetaDescription = initialData?.metaDescription ?? "";
    const nextKeywords = initialData?.keywords ?? [];
    // Copied rather than referenced so editing a FAQ does not mutate the cached
    // query result this form was initialised from.
    const nextFaqs = (initialData?.faqs ?? []).map((faq) => ({
      question: faq.question,
      answer: faq.answer,
    }));
    const nextDescription = initialData?.description ?? "";
    const nextUrl = initialData?.blogUrl ?? "";
    const nextCategory = initialData?.category ?? "";
    const nextPreview = resolveBlogCoverUrl(initialData?.coverImg ?? "");

    setBlogTitle(nextTitle);
    setMetaTitle(nextMetaTitle);
    setMetaDescription(nextMetaDescription);
    setKeywords(nextKeywords);
    setFaqs(nextFaqs);

    const nextStatus = initialData?.status ?? "published";
    setStatus(nextStatus);
    // Only a scheduled blog's date is carried into the picker. A published
    // blog's date is in the past, which would fail the future-time check if it
    // were pre-filled and the admin then switched to "Schedule".
    setPublishAt(
      nextStatus === "scheduled"
        ? toLocalInputValue(initialData?.publishedAt)
        : "",
    );
    setDescription(nextDescription);
    setBlogUrl(nextUrl);
    setCategory(nextCategory);
    setPreview(nextPreview);
    setImage(null);
    setIsSlugManuallyEdited(false);
    setIsSlugAvailable(isEdit ? Boolean(nextUrl) : false);
    setIsSlugChecking(false);
    setIsSlugValid(true);
  }, [initialData, isEdit]);

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: "Write your blog content here...",
      minHeight: 420,
      toolbarAdaptive: false,
      showCharsCounter: false,
      showWordsCounter: true,
      showXPathInStatusbar: false,
    }),
    [],
  );

  const handleImageChange = (file: File | null) => {
    setImage(file);

    if (!file) {
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
  };

  /** Says what actually happened, rather than a generic "saved". */
  const savedMessage = (verb: "created" | "updated") => {
    if (status === "draft") return `Draft ${verb}`;
    if (status === "scheduled") {
      return `Blog ${verb} and scheduled for ${new Date(publishAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    }
    return `Blog ${verb} and published`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const trimmedTitle = blogTitle.trim();
    const trimmedMetaTitle = metaTitle.trim();
    const trimmedMetaDescription = metaDescription.trim();
    const trimmedDescription = description.trim();
    const trimmedCategory = category.trim();
    const resolvedUrl = blogUrl.trim() || slugify(trimmedTitle);

    if (!trimmedTitle) {
      showSubmittedData("Blog title is required", "error");
      return;
    }

    if (!trimmedDescription) {
      showSubmittedData("Description is required", "error");
      return;
    }

    if (!isEdit && !image) {
      showSubmittedData("Cover image is required", "error");
      return;
    }

    if (status === "scheduled") {
      if (!publishAt) {
        showSubmittedData("Choose when this blog should be published", "error");
        return;
      }
      if (new Date(publishAt).getTime() <= Date.now()) {
        showSubmittedData("The scheduled time must be in the future", "error");
        return;
      }
    }

    const formData = new FormData();
    formData.append("blogTitle", trimmedTitle);
    formData.append("status", status);
    if (status === "scheduled") {
      // datetime-local gives a local-time string; toISOString converts it to
      // the UTC instant the API stores, so the post fires at the wall-clock
      // time the admin picked regardless of server timezone.
      formData.append("publishedAt", new Date(publishAt).toISOString());
    }
    formData.append("metaTitle", trimmedMetaTitle);
    formData.append("metaDescription", trimmedMetaDescription);
    // multipart has no array type, so these travel as JSON and are parsed
    // server-side in blog.service.
    formData.append("keywords", JSON.stringify(keywords));
    formData.append(
      "faqs",
      JSON.stringify(
        faqs
          .map((faq) => ({
            question: faq.question.trim(),
            answer: faq.answer.trim(),
          }))
          .filter((faq) => faq.question && faq.answer),
      ),
    );
    formData.append("description", trimmedDescription);
    formData.append("blogUrl", resolvedUrl);
    formData.append("category", trimmedCategory);

    if (image) {
      formData.append("coverImg", image);
    }

    try {
      if (isEdit && initialData?.id) {
        await updateBlog({
          id: initialData.id,
          formData,
        }).unwrap();
        showSubmittedData(savedMessage("updated"), "success");
      } else {
        await addBlog(formData).unwrap();
        showSubmittedData(savedMessage("created"), "success");
      }

      onSuccess?.();
    } catch (error) {
      console.error("Blog submit failed:", error);
      showSubmittedData("Failed to save blog", "error");
    }
  };

  const isSubmitDisabled =
    isLoading ||
    !blogTitle.trim() ||
    !description.trim() ||
    (!isEdit && !image) ||
    !isSlugValid ||
    isSlugChecking ||
    !isSlugAvailable;

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">
          {isEdit ? "Edit Blog" : "Create Blog"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your blog title, SEO details, category, FAQs, content, and cover
          image.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4 rounded-md border border-slate-200 bg-white p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FieldWrapper label="Blog Title">
              <TextField
                value={blogTitle}
                onChange={(nextValue) => {
                  setBlogTitle(nextValue);

                  if (!isSlugManuallyEdited) {
                    setBlogUrl(slugify(nextValue));
                  }
                }}
                placeholder="Enter blog title"
              />
            </FieldWrapper>

            <FieldWrapper label="Blog URL">
              <BlogUrlField
                url={blogUrl}
                setUrl={(nextValue) => {
                  setIsSlugManuallyEdited(true);
                  setBlogUrl(nextValue);
                }}
                currentUrl={initialData?.blogUrl}
                onAvailabilityChange={setIsSlugAvailable}
                onCheckingChange={setIsSlugChecking}
                onValidityChange={setIsSlugValid}
              />
            </FieldWrapper>
          </div>

          <FieldWrapper
            label="Meta Title (Optional)"
            hint="Used as the page title in search results. Falls back to the blog title."
          >
            <TextField
              value={metaTitle}
              onChange={setMetaTitle}
              placeholder="Enter meta title"
            />
          </FieldWrapper>

          <FieldWrapper label="Meta Description (Optional)">
            <TextField
              value={metaDescription}
              onChange={setMetaDescription}
              placeholder="Enter meta description"
            />
          </FieldWrapper>

          <FieldWrapper
            label="Keywords (Optional)"
            hint="Press Enter or comma after each keyword."
          >
            <BlogKeywordsField
              value={keywords}
              onChange={setKeywords}
              disabled={isLoading}
            />
          </FieldWrapper>

          <BlogCategoryCombobox
            value={category}
            onChange={setCategory}
            disabled={isLoading}
          />

          <FieldWrapper label="Description">
            <div className="overflow-hidden bg-white">
              <JoditEditor
                ref={editor}
                value={description}
                config={config}
                tabIndex={1}
                onBlur={(newContent) => setDescription(newContent)}
                onChange={() => {}}
              />
            </div>
          </FieldWrapper>

          <FieldWrapper
            label="FAQ Section (Optional)"
            hint="Shown as an expandable FAQ list at the end of the published blog."
          >
            <BlogFaqField value={faqs} onChange={setFaqs} disabled={isLoading} />
          </FieldWrapper>
        </div>

        <div className="space-y-6">
          <BlogScheduleField
            status={status}
            onStatusChange={(next) => {
              setStatus(next);
              // Pre-fill a sensible future time the first time Schedule is
              // picked, so the admin is not left with an empty required field.
              if (next === "scheduled" && !publishAt) {
                setPublishAt(defaultScheduleValue());
              }
            }}
            publishAt={publishAt}
            onPublishAtChange={setPublishAt}
            disabled={isLoading}
          />

          <BlogTocPreview html={description} />

          <div className="rounded-md border border-slate-200 bg-white p-5">
            <FieldWrapper
              label="Cover Image"
              hint={isEdit ? "Leave unchanged to keep the current cover image." : "Required for new blogs."}
            >
              <div className="space-y-3">
                <ImageField preview={preview} onChange={handleImageChange} />

                <div className="flex items-center justify-between gap-3 rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Quick upload
                    </p>
                    <p className="text-xs text-slate-500">
                      Upload one image, auto-copy the URL, then paste or use it where needed.
                    </p>
                  </div>

                  <BlogPhotoUploader
                    value={blogImagePreview}
                    onUploaded={(url) => setBlogImagePreview(url)}
                    className="w-full"
                  />
                </div>
              </div>
            </FieldWrapper>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-5">
            <p className="mb-4 text-sm text-slate-500">
              {status === "scheduled"
                ? "The blog will publish automatically at the time you set."
                : status === "draft"
                  ? "Saved as a draft — it will not appear on the website."
                  : isEdit
                    ? "Update the blog when everything looks correct."
                    : "Publish the blog after reviewing the content."}
            </p>

            <div className="flex flex-col gap-3">
              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="h-11 cursor-pointer rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading
                  ? isEdit
                    ? "Updating..."
                    : "Saving..."
                  : isEdit
                    ? "Update Blog"
                    : status === "scheduled"
                      ? "Schedule Blog"
                      : status === "draft"
                        ? "Save Draft"
                        : "Publish Blog"}
              </button>

              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Eye className="h-4 w-4" />
                Preview
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="h-11 cursor-pointer rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reads live form state, so it previews what is on screen right now —
          including content that has not been saved yet. */}
      <BlogPreview
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        blog={{
          blogTitle,
          blogUrl,
          description,
          coverImg: preview,
          category,
          metaTitle,
          metaDescription,
          keywords,
          faqs,
          status,
          publishedAt:
            status === "scheduled" && publishAt
              ? new Date(publishAt).toISOString()
              : initialData?.publishedAt ?? null,
        }}
      />
    </form>
  );
}
