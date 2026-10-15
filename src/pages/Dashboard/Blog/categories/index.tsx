import { useEffect, useMemo, useState } from "react";
import type { BlogCategoryItem } from "@/common/blog.interface";
import {
  useAddBlogCategoryMutation,
  useDeleteBlogCategoryMutation,
  useGetBlogCategoriesQuery,
  useUpdateBlogCategoryMutation,
} from "@/redux/store/endpoints/blogEndpoints";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { showSubmittedData } from "@/utils/show-submitted-data";
import {
  AlertTriangle,
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

type EditorState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; category: BlogCategoryItem };

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const err = error as { data?: { message?: string } };
    if (err.data?.message) return err.data.message;
  }
  return fallback;
}

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function BlogCategoriesPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<EditorState>({ mode: "closed" });
  const [pendingDelete, setPendingDelete] = useState<BlogCategoryItem | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryArgs = useMemo(() => ({ search: search || undefined }), [search]);
  const { data, isLoading, isFetching, isError } = useGetBlogCategoriesQuery(queryArgs);

  const [addCategory, { isLoading: isAdding }] = useAddBlogCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateBlogCategoryMutation();
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteBlogCategoryMutation();

  const categories = data?.data ?? [];
  const isSaving = isAdding || isUpdating;

  const openCreate = () => {
    setName("");
    setDescription("");
    setIsActive(true);
    setEditor({ mode: "create" });
  };

  const openEdit = (category: BlogCategoryItem) => {
    setName(category.name);
    setDescription(category.description ?? "");
    setIsActive(category.isActive);
    setEditor({ mode: "edit", category });
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      showSubmittedData("Category name is required", "error");
      return;
    }

    try {
      if (editor.mode === "edit") {
        const result = await updateCategory({
          id: editor.category._id,
          name: trimmed,
          description: description.trim(),
          isActive,
        }).unwrap();
        // The server reports how many blogs a rename moved, which is worth
        // surfacing rather than a generic success message.
        showSubmittedData(result.message || "Category updated", "success");
      } else {
        await addCategory({
          name: trimmed,
          description: description.trim(),
          isActive,
        }).unwrap();
        showSubmittedData("Category created", "success");
      }
      setEditor({ mode: "closed" });
    } catch (error) {
      showSubmittedData(getApiErrorMessage(error, "Failed to save category"), "error");
    }
  };

  const handleDelete = async (force: boolean) => {
    if (!pendingDelete) return;
    try {
      const result = await deleteCategory({ id: pendingDelete._id, force }).unwrap();
      showSubmittedData(result.message || "Category deleted", "success");
      setPendingDelete(null);
    } catch (error) {
      showSubmittedData(getApiErrorMessage(error, "Failed to delete category"), "error");
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Blog Categories</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage the categories available when writing a blog.
          </p>
        </div>

        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search categories"
              className="pl-9"
            />
          </div>

          <Button onClick={openCreate} className="shrink-0">
            <Plus className="mr-1.5 h-4 w-4" />
            Add Category
          </Button>
        </div>
      </div>

      {isLoading || isFetching ? (
        <TableSkeleton />
      ) : isError ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          Failed to load blog categories.
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <FolderTree className="mx-auto mb-3 h-9 w-9 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            {search ? "No categories match your search." : "No categories yet."}
          </p>
          {!search && (
            <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
              Add a category here and it becomes selectable when writing a blog.
            </p>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Blogs</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr
                    key={category._id}
                    className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {category.name}
                    </td>
                    <td className="max-w-[280px] truncate px-4 py-3 text-slate-600">
                      {category.description || (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{category.blogCount}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          category.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {category.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDate(category.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          aria-label={`Edit ${category.name}`}
                          className="rounded p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(category)}
                          aria-label={`Delete ${category.name}`}
                          className="rounded p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Create / edit ── */}
      <Dialog
        open={editor.mode !== "closed"}
        onOpenChange={(open) => !open && setEditor({ mode: "closed" })}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editor.mode === "edit" ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="category-name" className="text-sm font-medium text-slate-800">
                Name
              </label>
              <Input
                id="category-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rental Tips"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="category-description"
                className="text-sm font-medium text-slate-800"
              >
                Description <span className="text-slate-400">(optional)</span>
              </label>
              <Input
                id="category-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What belongs in this category?"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Available when writing a blog
            </label>

            {editor.mode === "edit" && editor.category.blogCount > 0 && (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                {editor.category.blogCount} blog
                {editor.category.blogCount === 1 ? "" : "s"} use this category.
                Renaming it will update {editor.category.blogCount === 1 ? "it" : "them"} too.
              </p>
            )}
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setEditor({ mode: "closed" })}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving || !name.trim()}>
              {isSaving && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              {editor.mode === "edit" ? "Save changes" : "Create category"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Delete ── */}
      <Dialog open={Boolean(pendingDelete)} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete category</DialogTitle>
          </DialogHeader>

          {pendingDelete && (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Delete <span className="font-semibold">{pendingDelete.name}</span>?
              </p>

              {pendingDelete.blogCount > 0 && (
                <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {pendingDelete.blogCount} blog
                    {pendingDelete.blogCount === 1 ? "" : "s"} currently use this
                    category. Deleting anyway will leave{" "}
                    {pendingDelete.blogCount === 1 ? "it" : "them"} uncategorized.
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="mt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPendingDelete(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleDelete((pendingDelete?.blogCount ?? 0) > 0)}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              {(pendingDelete?.blogCount ?? 0) > 0 ? "Delete anyway" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
