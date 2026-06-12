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
import { showSubmittedData } from "@/utils/show-submitted-data";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { BusinessFilterModal } from "./filter-modal";
import type { BusinessFilterRow, SeoLandingConfig } from "./filter-types";

interface ActionCellProps {
    filter: BusinessFilterRow;
    onUpdate: (id: string, data: SeoLandingConfig) => void | Promise<void>;
    onDelete: (id: string) => void | Promise<void>;
}

const ActionCell = ({ filter, onUpdate, onDelete }: ActionCellProps) => {
    const [openDelete, setOpenDelete] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = async () => {
        try {
            await onDelete(filter.id);
            showSubmittedData("Business filter deleted successfully", "success");
            setOpenDelete(false);
        } catch (error) {
            console.error("Delete business filter error:", error);
            showSubmittedData("Failed to delete business filter", "error");
        }
    };

    const handleUpdate = async (data: SeoLandingConfig) => {
        try {
            await onUpdate(filter.id, data);
            showSubmittedData("Business filter updated successfully", "success");
        } catch (error) {
            console.error("Update business filter error:", error);
            showSubmittedData("Failed to update business filter", "error");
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

            <BusinessFilterModal
                mode="edit"
                open={openEdit}
                onOpenChange={setOpenEdit}
                defaultValues={{
                    category: filter.category,
                    location: filter.location,
                    subLocation: filter.subLocation,
                    metaTitle: filter.metaTitle,
                    metaDescription: filter.metaDescription,
                    heading: filter.heading,
                    intro: filter.intro,
                    initialFilters: filter.initialFilters,
                }}
                onSubmit={handleUpdate}
            />

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete Business Filter"
                description={`Are you sure you want to delete "${filter.heading}"? This action cannot be undone.`}
                onDelete={handleDelete}
            />
        </>
    );
};

export default ActionCell;