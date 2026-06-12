import { ConfirmModal } from "@/components/confirm-modal";
import { DataTable } from "@/components/data-table";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Trash } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getColumns } from "./columns";
import { useToast } from "@/utils/use-toast";
import type { LocationItem } from "@/common/location.interface";
import { useBulkDeleteLocationsMutation, useGetAllLocationsQuery } from "@/redux/store/endpoints/locationEndpoints";
import LocationFormModal from "./location-form-modal";

const AllLocations = () => {
    const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
    const [page, setPage] = useState<number>(1);
    const [searchInput, setSearchInput] = useState<string>("");
    const [search, setSearch] = useState<string>("");
    const [openBulkDeleteConfirm, setOpenBulkDeleteConfirm] = useState(false);
    const [bulkDeleting, setBulkDeleting] = useState(false);

    const [formOpen, setFormOpen] = useState(false);
    const [editingLocation, setEditingLocation] = useState<LocationItem | null>(null);

    const { toast } = useToast();

    const selectedIds = useMemo(
        () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
        [rowSelection]
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            setSearch(searchInput.trim());
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const queryArgs = useMemo(
        () => ({
            page,
            ...(search ? { search_query: search } : {}),
        }),
        [page, search]
    );

    const {
        data: locationsResponse,
        isLoading,
        isFetching,
        isError,
        refetch: refetchLocations,
    } = useGetAllLocationsQuery(queryArgs);

    const pagination = locationsResponse?.pagination;
    const locations = locationsResponse?.data || [];

    const [bulkDelete] = useBulkDeleteLocationsMutation();

    const handleBulkDelete = async () => {
        if (!selectedIds.length) return;

        try {
            setBulkDeleting(true);
            await bulkDelete({ ids: selectedIds }).unwrap();
            toast({ title: "Deletion Successful!", type: "success" });
            setRowSelection({});
            refetchLocations();
        } catch (error) {
            toast({
                title: "Failed to delete locations",
                description: "Something went wrong. Please try again.",
                type: "error",
            });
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

    const handleAddNew = () => {
        setEditingLocation(null);
        setFormOpen(true);
    };

    const handleEdit = (location: LocationItem) => {
        setEditingLocation(location);
        setFormOpen(true);
    };

    const handleFormSuccess = () => {
        refetchLocations();
        setFormOpen(false);
        setEditingLocation(null);
    };

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center">
                <h2 className="text-2xl font-semibold">All Locations</h2>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Search by locality, postcode, state…"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    <Button onClick={handleAddNew} className="whitespace-nowrap">
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Location
                    </Button>

                    <Button
                        variant="destructive"
                        disabled={selectedIds.length === 0}
                        onClick={() => setOpenBulkDeleteConfirm(true)}
                    >
                        <Trash className="mr-2 h-4 w-4" />
                        Delete Selected ({selectedIds.length})
                    </Button>
                </div>
            </div>

            {isLoading && <TableSkeleton />}
            {isError && (
                <p className="text-red-500 text-center py-8">
                    Failed to load locations. Please try refreshing the page.
                </p>
            )}

            {!isLoading && !isError && (
                <DataTable
                    columns={getColumns(refetchLocations, handleEdit)} 
                    data={locations}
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
                title="Delete selected locations?"
                description={`You are about to permanently delete ${selectedIds.length} location(s). This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={handleBulkDelete}
            />

            <LocationFormModal
                open={formOpen}
                onOpenChange={(open) => {
                    setFormOpen(open);
                    if (!open) setEditingLocation(null);
                }}
                location={editingLocation}
                onSuccess={handleFormSuccess}
            />
        </div>
    );
};

export default AllLocations;