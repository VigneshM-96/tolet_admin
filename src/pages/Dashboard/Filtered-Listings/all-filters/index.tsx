import { DataTable } from "@/components/data-table";
import { DeleteModal } from "@/components/delete-modal";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Plus, Search, Trash } from "lucide-react";
import { useState } from "react";
import { BusinessFilterModal } from "./filter-modal";
import { getColumns } from "./columns";
import type { SeoLandingConfig } from "./filter-types";
import { useAddXmlMetadataMutation, useBulkDeleteXmlMetadataMutation, useDeleteXmlMetadataMutation, useGetXmlMetadataQuery, useUpdateXmlMetadataMutation } from "@/redux/store/endpoints/xmlMetadataEndpoints";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const AllBusinessFilters = () => {
    const [page, setPage] = useState(1);
    const [openAdd, setOpenAdd] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">(
        "active"
    );

    const { data, isLoading, isFetching, isError } = useGetXmlMetadataQuery({
        page,
        search: searchInput,
        isActive:
            activeFilter === "all"
                ? undefined
                : activeFilter === "active",
    });
    const [addXmlMetadata] = useAddXmlMetadataMutation();
    const [updateXmlMetadata] = useUpdateXmlMetadataMutation();
    const [deleteXmlMetadata] = useDeleteXmlMetadataMutation();
    const [bulkDeleteXmlMetadata] = useBulkDeleteXmlMetadataMutation();

    const tableData = data?.data ?? [];
    const handleCreate = async (payload: SeoLandingConfig) => {
        try {
            await addXmlMetadata(payload).unwrap();
            showSubmittedData("Business filter created successfully", "success");
            setOpenAdd(false);
        } catch (error) {
            console.error("Create business filter error:", error);
            showSubmittedData("Failed to create business filter", "error");
        }
    };

    const handleUpdate = async (id: string, payload: SeoLandingConfig) => {
        try {
            await updateXmlMetadata({ id, data: payload }).unwrap();
            showSubmittedData("Business filter updated successfully", "success");
        } catch (error) {
            console.error("Update business filter error:", error);
            showSubmittedData("Failed to update business filter", "error");
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteXmlMetadata({ id }).unwrap();
            showSubmittedData("Business filter deleted successfully", "success");
        } catch (error) {
            console.error("Delete business filter error:", error);
            showSubmittedData("Failed to delete business filter", "error");
        }
    };

    const handleBulkDelete = async () => {
        try {
            await bulkDeleteXmlMetadata({
                ids: selectedIds,
                isAllSelected: false,
                excludedIds: [],
            }).unwrap();

            setSelectedIds([]);
            showSubmittedData("Business filters deleted successfully", "success");
        } catch (error) {
            console.error("Bulk delete business filters error:", error);
            showSubmittedData("Failed to delete business filters", "error");
        }
    };

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <h2 className="text-2xl font-semibold">All Business Filters</h2>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            placeholder="Search category, location, heading..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select
                        value={activeFilter}
                        onValueChange={(value) =>
                            setActiveFilter(value as "all" | "active" | "inactive")
                        }
                    >
                        <SelectTrigger className="w-full sm:w-40">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="all">All</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button onClick={() => setOpenAdd(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Business Filter
                    </Button>

                    {selectedIds.length > 0 && (
                        <DeleteModal
                            trigger={
                                <Button variant="destructive">
                                    <Trash className="mr-2 h-4 w-4" />
                                    Delete ({selectedIds.length})
                                </Button>
                            }
                            title="Delete Business Filters"
                            description="Are you sure you want to delete the selected business filters? This action cannot be undone."
                            onDelete={handleBulkDelete}
                        />
                    )}
                </div>
            </div>

            {isLoading && <TableSkeleton />}

            {isError && (
                <p className="text-center text-red-500">
                    Failed to load business filters
                </p>
            )}

            {!isLoading && !isError && tableData.length > 0 && (
                <DataTable
                    columns={getColumns({
                        onUpdate: handleUpdate,
                        onDelete: handleDelete,
                    })}
                    data={tableData}
                    pagination={data?.pagination}
                    page={page}
                    onPageChange={setPage}
                    isFetching={isFetching}
                    onRowSelectionChangeLegacy={setSelectedIds}
                />
            )}

            {!isLoading && !isError && tableData.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                    No business filters found.
                </div>
            )}

            <BusinessFilterModal
                mode="add"
                open={openAdd}
                onOpenChange={setOpenAdd}
                onSubmit={handleCreate}
            />
        </div>
    );
};

export default AllBusinessFilters;