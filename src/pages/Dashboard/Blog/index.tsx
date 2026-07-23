import { ConfirmModal } from "@/components/confirm-modal";
import { DataTable } from "@/components/data-table";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Trash } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useToast } from "@/utils/use-toast";
import { getColumns } from "./_components/columns";
import {
  useBulkDeleteBlogsMutation,
  useGetAllBlogsQuery,
} from "@/redux/store/endpoints/blogEndpoints";
import { Link } from "react-router-dom";

const AllBlogs = () => {
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [selectAllMode, setSelectAllMode] = useState(false);
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState<number>(1);
  const [searchInput, setSearchInput] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [openBulkDeleteConfirm, setOpenBulkDeleteConfirm] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);

    return () => clearTimeout(t);
  }, [searchInput]);

  const queryArgs = useMemo(
    () => ({
      page,
      ...(search ? { search } : {}),
    }),
    [page, search],
  );

  const {
    data: blogsResponse,
    isLoading,
    isFetching,
    isError,
  } = useGetAllBlogsQuery(queryArgs);

  const [bulkDeleteBlogs] = useBulkDeleteBlogsMutation();

  const pagination = blogsResponse?.pagination;
  const blogs = useMemo(() => blogsResponse?.data || [], [blogsResponse?.data]);
  const total = pagination?.total ?? 0;

  const effectiveRowSelection = useMemo(() => {
    if (!selectAllMode) return rowSelection;

    const selection: Record<string, boolean> = {};
    for (const item of blogs) {
      if (!excludedIds.has(item.id)) {
        selection[item.id] = true;
      }
    }
    return selection;
  }, [selectAllMode, excludedIds, blogs, rowSelection]);

  const selectedCount = selectAllMode
    ? total - excludedIds.size
    : Object.keys(rowSelection).length;

  const handleSelectAll = useCallback(() => {
    setSelectAllMode(true);
    setExcludedIds(new Set());
    setRowSelection({});
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectAllMode(false);
    setExcludedIds(new Set());
    setRowSelection({});
  }, []);

  const handleRowSelectionChange = useCallback(
    (
      updaterOrValue:
        | Record<string, boolean>
        | ((old: Record<string, boolean>) => Record<string, boolean>),
    ) => {
      if (!selectAllMode) {
        setRowSelection(updaterOrValue);
        return;
      }

      const newSelection =
        typeof updaterOrValue === "function"
          ? updaterOrValue(effectiveRowSelection)
          : updaterOrValue;

      setExcludedIds((prev) => {
        const next = new Set(prev);

        for (const item of blogs) {
          const wasSelected = !prev.has(item.id);
          const isNowSelected = !!newSelection[item.id];

          if (wasSelected && !isNowSelected) next.add(item.id);
          else if (!wasSelected && isNowSelected) next.delete(item.id);
        }

        return next;
      });
    },
    [selectAllMode, effectiveRowSelection, blogs],
  );

  const handleBulkDelete = async () => {
    if (!selectedCount) return;

    try {
      setBulkDeleting(true);

      await bulkDeleteBlogs({
        ids: selectAllMode ? [] : Object.keys(rowSelection),
        excludedIds: selectAllMode ? Array.from(excludedIds) : [],
        isAllSelected: selectAllMode,
      }).unwrap();

      toast({
        title: "Blogs deleted successfully!",
        type: "success",
      });

      handleClearSelection();
      setOpenBulkDeleteConfirm(false);
    } catch (error) {
      console.error("Bulk delete blogs failed:", error);
      toast({
        title: "Failed to delete blogs",
        type: "error",
      });
    } finally {
      setBulkDeleting(false);
    }
  };

  const handlePageChange = (nextPage: number) => {
    setPage((prev) => {
      if (nextPage < 1) return prev;
      const maxPage = pagination?.pages ?? prev;
      if (nextPage > maxPage) return prev;
      return nextPage;
    });
  };

  const columns = useMemo(
    () => getColumns(handleSelectAll, handleClearSelection),
    [handleSelectAll, handleClearSelection],
  );

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-semibold shrink-0">All Blogs</h2>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search blogs..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>

          {
            selectedCount > 0 &&
            <Button
              variant="destructive"
              disabled={selectedCount === 0}
              onClick={() => setOpenBulkDeleteConfirm(true)}
              className="w-full sm:w-auto whitespace-nowrap"
            >
              <Trash className="mr-2 h-4 w-4" />
              Delete Selected ({selectedCount})
            </Button>
          }
          <Link to="/dashboard/blogs/add" className="w-full sm:w-auto">
            <Button className="flex w-full sm:w-auto items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Blog
            </Button>
          </Link>
        </div>
      </div>

      {isLoading && <TableSkeleton />}

      {isError && (
        <p className="text-center text-red-500">Failed to load blogs</p>
      )}

      {!isLoading && !isError && (
        <DataTable
          columns={columns}
          data={blogs}
          getRowId={(row) => row.id}
          rowSelection={effectiveRowSelection}
          onRowSelectionChange={handleRowSelectionChange}
          pagination={pagination}
          page={page}
          onPageChange={handlePageChange}
          isFetching={isFetching || bulkDeleting}
        />
      )}

      <ConfirmModal
        open={openBulkDeleteConfirm}
        onOpenChange={setOpenBulkDeleteConfirm}
        tone="danger"
        loading={bulkDeleting}
        title={`Delete ${selectedCount} Blog${selectedCount > 1 ? "s" : ""}?`}
        description="This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleBulkDelete}
      />
    </div>
  );
};

export default AllBlogs;