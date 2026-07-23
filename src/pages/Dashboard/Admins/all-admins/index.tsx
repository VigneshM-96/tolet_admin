import type { AdminCreatePayload, AdminUpdatePayload } from "@/common/admin.interface";
import { DataTable } from "@/components/data-table";
import { DeleteModal } from "@/components/delete-modal";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    useBulkDeleteAdminsMutation,
    useCreateAdminMutation,
    useGetAllAdminsQuery,
} from "@/redux/store/endpoints/adminsEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Plus, Search, Trash } from "lucide-react";
import { useState } from "react";
import { AdminModal } from "./admin-modal";
import { getColumns } from "./columns";
import { RoleFilterDropdown } from "./role-dropdown";

const AllAdmins = () => {
    const [openAdd, setOpenAdd] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [roleFilter, setRoleFilter] = useState<string>("all");
    const [searchInput, setSearchInput] = useState<string>("");

    const {
        data: adminsResponse,
        isLoading,
        isError,
        refetch: refetchAdmins,
    } = useGetAllAdminsQuery({
        page: 1,
        search_query: searchInput.trim(),
        role: roleFilter === "all" ? undefined : roleFilter,
    });

    const [createAdmin] = useCreateAdminMutation();
    const [bulkDeleteAdmins] = useBulkDeleteAdminsMutation();

    const handleCreate = async (data: AdminCreatePayload | AdminUpdatePayload) => {
        const createData = data as AdminCreatePayload;

        try {
            await createAdmin(createData).unwrap();
            showSubmittedData("Admin created successfully", "success");
            refetchAdmins();
            setOpenAdd(false);
        } catch (error) {
            console.error("Create admin error:", error);
            showSubmittedData("Failed to create admin", "error");
        }
    };

    const handleBulkDelete = async (ids: string[]) => {
        try {
            await bulkDeleteAdmins({ ids }).unwrap();
            showSubmittedData("Admins deleted successfully", "success");
            refetchAdmins();
            setSelectedIds([]);
        } catch (error) {
            console.error("Bulk delete error:", error);
            showSubmittedData("Failed to delete admins", "error");
        }
    };

    const admins = adminsResponse?.data || [];

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-2xl font-semibold shrink-0">All Admins</h2>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
                        <div className="relative w-full sm:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search name, email, phone…"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <RoleFilterDropdown
                            value={roleFilter}
                            onValueChange={setRoleFilter}
                        />
                        <Button onClick={() => setOpenAdd(true)} className="w-full sm:w-auto"><Plus />Add Admin</Button>
                    </div>

                    {selectedIds.length > 0 && (
                        <DeleteModal
                            trigger={
                                <Button variant="destructive">
                                    <Trash className="mr-2 h-4 w-4" />
                                    Delete ({selectedIds.length})
                                </Button>
                            }
                            title="Delete Administrators"
                            description="Are you sure you want to delete the selected administrators? This action cannot be undone."
                            onDelete={() => handleBulkDelete(selectedIds)}
                        />
                    )}
                </div>
            </div>

            {isLoading && <TableSkeleton />}

            {isError && <p className="text-red-500 text-center">Failed to load admins</p>}

            {!isLoading && !isError && admins.length > 0 && (
                <DataTable
                    columns={getColumns(refetchAdmins)}
                    data={admins}
                    //@ts-ignore
                    onRowSelectionChange={setSelectedIds}
                />
            )}

            {!isLoading && !isError && admins.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No admins found.
                </div>
            )}

            <AdminModal
                mode="add"
                open={openAdd}
                onOpenChange={setOpenAdd}
                onSubmit={handleCreate}
            />
        </div>
    );
};

export default AllAdmins;