import type { USER_STATUS, USER_TYPE } from "@/common/user.interface";
import { DataTable } from "@/components/data-table";
import { DeleteModal } from "@/components/delete-modal";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useDeleteUsersBulkMutation,
  useGetAllUsersQuery,
} from "@/redux/store/endpoints/usersEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Search, Trash } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getColumns } from "./columns";
import { UserTypeFilterDropdown } from "./user-filter";
import { UserStatusFilterDropdown } from "./user-status-dropdown";

type UserTypeFilter = USER_TYPE | "all";

const AllUsers = () => {
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [selectAllMode, setSelectAllMode] = useState(false);
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [userTypeFilter, setUserTypeFilter] = useState<UserTypeFilter>("all");
  const [status, setStatus] = useState<"all" | USER_STATUS>("all");

  useEffect(() => {
    setPage(1);
  }, [searchInput, userTypeFilter]);

  const {
    data: usersRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAllUsersQuery({
    page,
    search_query: searchInput.trim(),
    user_type: userTypeFilter === "all" ? undefined : userTypeFilter,
    status: status === "all" ? undefined : status,
  });

  const users = useMemo(() => usersRes?.data ?? [], [usersRes?.data]);
  const pagination = usersRes?.pagination;
  const total = pagination?.total ?? 0;

  // ── Computed selection ───────────────────────────────────────────
  const effectiveRowSelection = useMemo(() => {
    if (!selectAllMode) return rowSelection;
    const sel: Record<string, boolean> = {};
    for (const item of users) {
      if (!excludedIds.has(item.id)) {
        sel[item.id] = true;
      }
    }
    return sel;
  }, [selectAllMode, excludedIds, users, rowSelection]);

  const selectedCount = selectAllMode
    ? total - excludedIds.size
    : Object.keys(rowSelection).length;

  // ── Selection handlers ──────────────────────────────────────────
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
        for (const item of users) {
          const wasSelected = !prev.has(item.id);
          const isNowSelected = !!newSelection[item.id];
          if (wasSelected && !isNowSelected) next.add(item.id);
          else if (!wasSelected && isNowSelected) next.delete(item.id);
        }
        return next;
      });
    },
    [selectAllMode, effectiveRowSelection, users],
  );

  const [deleteUsersBulk, { isLoading: isDeleting }] =
    useDeleteUsersBulkMutation();

  const handleBulkDelete = async () => {
    if (!selectedCount) {
      showSubmittedData("No users selected", "error");
      return;
    }

    try {
      await deleteUsersBulk({
        ids: selectAllMode ? [] : Object.keys(rowSelection),
        isAllSelected: selectAllMode,
        ...(selectAllMode && excludedIds.size > 0
          ? { excludedIds: Array.from(excludedIds) }
          : {}),
      }).unwrap();

      showSubmittedData(
        selectedCount > 1
          ? "Users deleted successfully"
          : "User deleted successfully",
        "success",
      );

      handleClearSelection();
      refetch();
    } catch {
      showSubmittedData("Failed to delete users", "error");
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
    () => getColumns(refetch, handleSelectAll, handleClearSelection),
    [refetch, handleSelectAll, handleClearSelection],
  );

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-semibold">All Users</h2>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <div className="relative w-full sm:w-70">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, email, phone…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>

          <UserStatusFilterDropdown value={status} onValueChange={setStatus} />
          <UserTypeFilterDropdown
            value={userTypeFilter}
            onValueChange={setUserTypeFilter}
          />

          {selectedCount > 0 && (
            <DeleteModal
              trigger={
                <Button
                  variant="destructive"
                  disabled={isDeleting}
                  className="w-full sm:w-auto"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete ({selectedCount})
                </Button>
              }
              title={`Delete ${selectedCount} User${selectedCount > 1 ? "s" : ""}?`}
              description="This action cannot be undone."
              onDelete={handleBulkDelete}
            />
          )}
        </div>
      </div>

      {isLoading && <TableSkeleton />}

      {isError && (
        <div className="text-center py-8">
          <p className="text-red-600">Failed to load users.</p>
          <Button variant="outline" onClick={() => refetch()} className="mt-4">
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <DataTable
            columns={columns}
            data={users}
            rowSelection={effectiveRowSelection}
            onRowSelectionChange={handleRowSelectionChange}
            pagination={pagination}
            page={page}
            onPageChange={handlePageChange}
            isFetching={isFetching}
          />

          {users.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No users found.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AllUsers;
