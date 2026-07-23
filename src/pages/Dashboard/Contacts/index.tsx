import { ConfirmModal } from "@/components/confirm-modal";
import { DataTable } from "@/components/data-table";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useBulkDeleteAdminContactUsMutation,
  useGetAdminContactUsQuery,
} from "@/redux/store/endpoints/contactEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { RefreshCcw, Search, Trash } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getColumns } from "./columns";

const LIMIT = 20;

const AdminContactUs = () => {
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [openBulkDeleteConfirm, setOpenBulkDeleteConfirm] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const selectedIds = useMemo(
    () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
    [rowSelection],
  );

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const queryArgs = useMemo(
    () => ({ page, limit: LIMIT, ...(search ? { search } : {}) }),
    [page, search],
  );

  const {
    data: contactsData,
    isLoading,
    isFetching,
    isError,
    refetch: refetchContacts,
  } = useGetAdminContactUsQuery(queryArgs);

  const pagination = contactsData?.pagination;

  const [bulkDelete] = useBulkDeleteAdminContactUsMutation();

  const handleBulkDelete = async () => {
    if (!selectedIds.length) {
      showSubmittedData("No valid rows selected", "error");
      setOpenBulkDeleteConfirm(false);
      return;
    }

    try {
      setBulkDeleting(true);
      await bulkDelete({
        ids: selectedIds,
        isAllSelected: false
      }).unwrap();
      showSubmittedData("Messages deleted successfully", "success");
      setRowSelection({});
      refetchContacts();
    } catch {
      showSubmittedData("Failed to delete messages", "error");
    } finally {
      setBulkDeleting(false);
      setOpenBulkDeleteConfirm(false);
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

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center justify-end">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 w-full sm:w-auto">
          <div className="w-full sm:w-96 relative">
            <div className="absolute top-1/2 -translate-y-1/2 right-3">
              <Search className="text-gray-400" />
            </div>
            <Input
              className="w-full"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, subject…"
            />
          </div>

          <Button
            variant="outline"
            onClick={() => refetchContacts()}
            className="py-6 w-full sm:w-auto"
          >
            <RefreshCcw />
            Refresh
          </Button>

          <Button
            className="py-6 w-full sm:w-auto"
            variant="destructive"
            onClick={() => setOpenBulkDeleteConfirm(true)}
            disabled={selectedIds.length === 0}
          >
            <Trash />
            Bulk Delete
          </Button>
        </div>
      </div>

      {isLoading && <TableSkeleton />}
      {isError && <p className="text-red-500">Failed to load messages</p>}

      {!isLoading && contactsData && (
        <DataTable
          columns={getColumns(refetchContacts)}
          data={contactsData.data}
          getRowId={(row) => row.id}
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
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
        title="Delete selected messages?"
        description={`You are about to permanently delete ${selectedIds.length} item(s). This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleBulkDelete}
      />
    </div>
  );
};

export default AdminContactUs;
