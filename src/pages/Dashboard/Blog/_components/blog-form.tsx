import JoditEditor from "jodit-react";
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
import { showSubmittedData } from "@/utils/show-submitted-data";
import BlogCategoryCombobox from "./blog-category-field";
import BlogPhotoUploader from "./blog-image-uploader";
import BlogUrlField from "./blog-url-input";
import { ImageField } from "./image-field";

type BlogFormMode = "create" | "edit";

export interface BlogInitialData {
   id?: string;
   title?: string;
   content?: string;
   imageUrl?: string;
   url?: string;
   category?: string;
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

   const [title, setTitle] = useState("");
   const [content, setContent] = useState("");
   const [url, setUrl] = useState("");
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
      const nextTitle = initialData?.title ?? "";
      const nextContent = initialData?.content ?? "";
      const nextUrl = initialData?.url ?? "";
      const nextCategory = initialData?.category ?? "";
      const nextPreview = initialData?.imageUrl ?? "";

      setTitle(nextTitle);
      setContent(nextContent);
      setUrl(nextUrl);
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

   const handleSubmit = async (e: FormEvent) => {
      e.preventDefault();

      const trimmedTitle = title.trim();
      const trimmedContent = content.trim();
      const trimmedCategory = category.trim();
      const resolvedUrl = url.trim() || slugify(trimmedTitle);

      if (!trimmedTitle) {
         showSubmittedData("Title is required", "error");
         return;
      }

      if (!trimmedCategory) {
         showSubmittedData("Category is required", "error");
         return;
      }

      if (!trimmedContent) {
         showSubmittedData("Content is required", "error");
         return;
      }

      const formData = new FormData();
      formData.append("title", trimmedTitle);
      formData.append("content", trimmedContent);
      formData.append("url", resolvedUrl);
      formData.append("category", trimmedCategory);

      if (image) {
         formData.append("image", image);
      }

      try {
         if (isEdit && initialData?.id) {
            await updateBlog({
               id: initialData.id,
               formData,
            }).unwrap();
            showSubmittedData("Blog updated successfully", "success");
         } else {
            await addBlog(formData).unwrap();
            showSubmittedData("Blog created successfully", "success");
         }

         onSuccess?.();
      } catch (error) {
         console.error("Blog submit failed:", error);
         showSubmittedData("Failed to save blog", "error");
      }
   };

   const isSubmitDisabled =
      isLoading ||
      !title.trim() ||
      !category.trim() ||
      !content.trim() ||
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
               Manage your blog title, category, content, slug, and cover image.
            </p>
         </div>

         <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-4 rounded-md border border-slate-200 bg-white p-6">
               <div className="grid grid-cols-2 gap-6">
                  <FieldWrapper label="Blog Title">
                     <TextField
                        value={title}
                        onChange={(nextValue) => {
                           setTitle(nextValue);

                           if (!isSlugManuallyEdited) {
                              setUrl(slugify(nextValue));
                           }
                        }}
                        placeholder="Enter blog title"
                     />
                  </FieldWrapper>

                  <FieldWrapper label="Blog URL">
                     <BlogUrlField
                        url={url}
                        setUrl={(nextValue) => {
                           setIsSlugManuallyEdited(true);
                           setUrl(nextValue);
                        }}
                        currentUrl={initialData?.url}
                        onAvailabilityChange={setIsSlugAvailable}
                        onCheckingChange={setIsSlugChecking}
                        onValidityChange={setIsSlugValid}
                     />
                  </FieldWrapper>
               </div>

               <BlogCategoryCombobox
                  value={category}
                  onChange={setCategory}
                  disabled={isLoading}
               />

               <FieldWrapper label="Blog Content">
                  <div className="overflow-hidden bg-white">
                     <JoditEditor
                        ref={editor}
                        value={content}
                        config={config}
                        tabIndex={1}
                        onBlur={(newContent) => setContent(newContent)}
                        onChange={() => { }}
                     />
                  </div>
               </FieldWrapper>
            </div>

            <div className="space-y-6">
               <div className="rounded-md border border-slate-200 bg-white p-5">
                  <FieldWrapper
                     label="Cover Image"
                     hint="Recommended: clean landscape image."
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
                     {isEdit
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
                              : "Publishing..."
                           : isEdit
                              ? "Update Blog"
                              : "Publish Blog"}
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
      </form>
   );
}