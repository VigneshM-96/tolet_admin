import type { CreateIndustryPayload, IndustryResponse } from "@/common/industry.interface";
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
import { useDeleteIndustryByIdMutation, useUpdateIndustryMutation } from "@/redux/store/endpoints/industryEndpoints";

import { showSubmittedData } from "@/utils/show-submitted-data";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { IndustryModal } from "./user-modal";

interface ActionCellProps {
    industry: IndustryResponse;
    refetchIndustries: () => void;
}

const ActionCell = ({ industry, refetchIndustries }: ActionCellProps) => {
    const [updateIndustry] = useUpdateIndustryMutation();
    const [deleteIndustryById] = useDeleteIndustryByIdMutation();

    const [openDelete, setOpenDelete] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = async () => {
        try {
            await deleteIndustryById({ id: industry.id }).unwrap();
            showSubmittedData("Industry deleted successfully", "success");
            refetchIndustries();
            setOpenDelete(false);
        } catch (error) {
            showSubmittedData("Failed to delete industry", "error");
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
                        onClick={() => {
                            setDropdownOpen(false);
                            setOpenEdit(true);
                        }}
                    >
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => {
                            setDropdownOpen(false);
                            setOpenDelete(true);
                        }}
                    >
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete Industry"
                description={`Are you sure you want to delete "${industry.industry_name}"? This will also delete all associated sub-industries. This action cannot be undone.`}
                onDelete={handleDelete}
            />

            <IndustryModal
                mode="edit"
                open={openEdit}
                onOpenChange={setOpenEdit}
                defaultValues={{
                    industry_name: industry.industry_name,
                    sub_industries: industry.sub_industries.map((sub) => ({
                        title: sub.title,
                    })),
                }}
                onSubmit={async (data: CreateIndustryPayload) => {
                    try {
                        await updateIndustry({ id: industry.id, payload: data }).unwrap();
                        showSubmittedData("Industry updated successfully", "success");
                        refetchIndustries();
                    } catch (error) {
                        showSubmittedData("Failed to update industry", "error");
                    } finally {
                        setOpenEdit(false);
                    }
                }}
            />
        </>
    );
};

export default ActionCell;