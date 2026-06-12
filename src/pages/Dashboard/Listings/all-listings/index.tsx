import type {
  ListingItem,
  ListingStatusDropdown,
  SortField,
  SortOrder,
  Status,
  UUID,
} from "@/common/listing.interface";
import { DataTable } from "@/components/data-table";
import { TableSkeleton } from "@/components/table-loader";
import { Input } from "@/components/ui/input";
import {
  useDeleteListingsBulkMutation,
  useGetAllListingsQuery,
  useUpdateListingsStatusBulkMutation,
} from "@/redux/store/endpoints/listingEndpoints";
import type { SortingState } from "@tanstack/react-table";
import { Search } from "lucide-react";
import type React from "react";
import { useCallback, useMemo, useState } from "react";
import { BulkActionsBar } from "./bulk-action-bar";
import { getColumns } from "./columns";
import { ListingStatusFilterDropdown } from "./role-dropdown";
import { StatusFilterDropdown } from "./status-dropdown";

const AllListings = () => {
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [listingStatus, setListingStatus] =
    useState<ListingStatusDropdown>("all");
  const [searchInput, setSearchInput] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [bulkNewStatus, setBulkNewStatus] = useState<Status | "">("");
  const [sorting, setSorting] = useState<SortingState>([]);

  // ── Selection state (exclusion-based model) ──────────────────────
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [selectAllMode, setSelectAllMode] = useState(false);
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());

  const industryFilter = useMemo<UUID[]>(() => [], []);

  const sortBy = sorting[0]?.id as SortField | undefined;
  const sortOrder = sorting[0]?.desc
    ? "desc"
    : sorting[0]
      ? "asc"
      : (undefined as SortOrder | undefined);

  const {
    data: listingsResponse,
    isLoading,
    isFetching,
    isError,
  } = useGetAllListingsQuery({
    page,
    sort_by: sortBy,
    sort_order: sortOrder,
    body: {
      search_query: searchInput.trim() || undefined,
      industry: industryFilter.length ? industryFilter : undefined,
      listing_status: listingStatus !== "all" ? listingStatus : undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
      limit: 20,
    },
  });

  const [deleteBulk, { isLoading: isDeleting }] =
    useDeleteListingsBulkMutation();
  const [updateStatusBulk, { isLoading: isUpdatingStatus }] =
    useUpdateListingsStatusBulkMutation();

  const listings = useMemo(
    () => listingsResponse?.data || [],
    [listingsResponse?.data],
  );
  const pagination = listingsResponse?.pagination;
  const total = pagination?.total ?? 0;

  const effectiveRowSelection = useMemo(() => {
    if (!selectAllMode) return rowSelection;
    const sel: Record<string, boolean> = {};
    for (const item of listings) {
      if (!excludedIds.has(item.id)) {
        sel[item.id] = true;
      }
    }
    return sel;
  }, [selectAllMode, excludedIds, listings, rowSelection]);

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
        for (const item of listings) {
          const wasSelected = !prev.has(item.id);
          const isNowSelected = !!newSelection[item.id];

          if (wasSelected && !isNowSelected) next.add(item.id);
          else if (!wasSelected && isNowSelected) next.delete(item.id);
        }
        return next;
      });
    },
    [selectAllMode, effectiveRowSelection, listings],
  );

  const resetAfterAction = () => {
    handleClearSelection();
    setBulkNewStatus("");
  };

  const handleBulkStatusUpdate = async (notice?: string) => {
    if (!selectedCount || !bulkNewStatus) return;

    try {
      await updateStatusBulk({
        ids: selectAllMode ? [] : Object.keys(rowSelection),
        status: bulkNewStatus as Status,
        isAllSelected: selectAllMode,
        ...(selectAllMode && excludedIds.size > 0
          ? { excludedIds: Array.from(excludedIds) }
          : {}),
        ...(notice ? { notice } : {}),
      }).unwrap();

      resetAfterAction();
    } catch (err) {
      console.error("Bulk status update failed:", err);
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedCount) return;

    try {
      await deleteBulk({
        ids: selectAllMode ? [] : Object.keys(rowSelection),
        isAllSelected: selectAllMode,
        ...(selectAllMode && excludedIds.size > 0
          ? { excludedIds: Array.from(excludedIds) }
          : {}),
      }).unwrap();
      resetAfterAction();
    } catch (err) {
      console.error("Bulk delete failed:", err);
    }
  };

  const handleFilterChange = () => setPage(1);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    handleFilterChange();
  };

  const columns = useMemo(
    () => getColumns(() => {}, handleSelectAll, handleClearSelection),
    [handleSelectAll, handleClearSelection],
  );

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
          <div className="relative w-full sm:w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search title, email, location…"
              value={searchInput}
              onChange={handleSearch}
              className="pl-10"
            />
          </div>

          <ListingStatusFilterDropdown
            value={listingStatus}
            onValueChange={(v: string) => {
              setListingStatus(v as ListingStatusDropdown);
              handleFilterChange();
            }}
          />

          <StatusFilterDropdown
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v as Status | "all");
              handleFilterChange();
            }}
          />
        </div>

        {selectedCount > 0 && (
          <BulkActionsBar
            selectedCount={selectedCount}
            bulkNewStatus={bulkNewStatus}
            setBulkNewStatus={setBulkNewStatus}
            onStatusUpdate={handleBulkStatusUpdate}
            onDelete={handleBulkDelete}
            isUpdatingStatus={isUpdatingStatus}
            isDeleting={isDeleting}
          />
        )}
      </div>

      {isLoading && <TableSkeleton />}
      {isError && (
        <p className="text-red-500 text-center">Failed to load listings</p>
      )}

      {!isLoading && !isError && listings.length > 0 && (
        <div className="relative">
          <DataTable
            columns={columns}
            data={listings}
            pagination={pagination}
            page={page}
            onPageChange={setPage}
            isFetching={isFetching}
            rowSelection={effectiveRowSelection}
            onRowSelectionChange={handleRowSelectionChange}
            sorting={sorting}
            onSortingChange={setSorting}
            getRowId={(row: ListingItem) => row.id}
            getRowClassName={(row: ListingItem) =>
              row.status === "pending"
                ? "bg-blue-100 hover:bg-blue-100"
                : row.has_pending_edits
                  ? "bg-blue-100 hover:bg-blue-100"
                  : ""
            }
          />
        </div>
      )}

      {!isLoading && !isError && listings.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No listings found.
        </div>
      )}
    </div>
  );
};

export default AllListings;
