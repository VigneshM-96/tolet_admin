import type { Admin, AdminCreatePayload, AdminUpdatePayload } from "@/common/admin.interface";
import { DeleteModal } from "@/components/delete-modal";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    useDeleteAdminByIdMutation,
    useUpdateAdminMutation,
} from "@/redux/store/endpoints/adminsEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { AdminModal } from "./admin-modal";

interface ActionCellProps {
    admin: Admin;
    refetchAdmins: () => void;
}

const ActionCell = ({ admin, refetchAdmins }: ActionCellProps) => {
    const [updateAdmin] = useUpdateAdminMutation();
    const [deleteAdminById] = useDeleteAdminByIdMutation();

    const [openDelete, setOpenDelete] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = async () => {
        try {
            await deleteAdminById({ id: admin.id }).unwrap();
            showSubmittedData("Admin deleted successfully", "success");
            refetchAdmins();
            setOpenDelete(false);
        } catch (error) {
            console.error("Delete error:", error);
            showSubmittedData("Failed to delete admin", "error");
        }
    };

    const handleUpdate = async (
        data: AdminUpdatePayload | AdminCreatePayload
    ) => {
        const updateData = data as AdminUpdatePayload;

        try {
            await updateAdmin({ id: admin.id, body: updateData }).unwrap();
            showSubmittedData("Admin updated successfully", "success");
            refetchAdmins();
        } catch (error) {
            console.error("Update error:", error);
            showSubmittedData("Failed to update admin", "error");
        } finally {
            setOpenEdit(false);
        }
    };

    return (
        <>
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setDropdownOpen(false);
                            setOpenEdit(true);
                        }}
                    >
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onSelect={(e) => {
                            e.preventDefault();
                            setDropdownOpen(false);
                            setOpenDelete(true);
                        }}
                    >
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AdminModal
                mode="edit"
                open={openEdit}
                onOpenChange={setOpenEdit}
                defaultValues={{
                    name: admin.name,
                    email: admin.email,
                    phone: admin.phone,
                    role: admin.role,
                    is_active: admin.is_active,
                }}
                onSubmit={handleUpdate}
            />

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete Administrator"
                description={`Are you sure you want to delete "${admin.name}"? This action cannot be undone.`}
                onDelete={handleDelete}
            />
        </>
    );
};

export default ActionCell;