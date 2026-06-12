// src/app/(wherever)/industries/action-cell.tsx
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
import {
    useDeleteIndustryAndReassignMutation,
    useDeleteIndustryByIdMutation,
    useUpdateIndustryMutation,
} from "@/redux/store/endpoints/industryEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { AssignIndustryModal } from "./assign-industry-modal";
import { IndustryModal } from "./industry-modal";

interface ActionCellProps {
    industry: IndustryResponse;
    refetchIndustries: () => void;
}

const ActionCell = ({ industry, refetchIndustries }: ActionCellProps) => {
    const [updateIndustry] = useUpdateIndustryMutation();
    const [deleteIndustryById] = useDeleteIndustryByIdMutation();
    const [deleteIndustryAndReassign] = useDeleteIndustryAndReassignMutation();

    const assignedCount = industry.totalAssignedListings ?? 0;

    const [openDelete, setOpenDelete] = useState(false);
    const [openReassignDelete, setOpenReassignDelete] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const onDeleteClick = () => {
        setDropdownOpen(false);
        if (assignedCount > 0) return setOpenReassignDelete(true);
        setOpenDelete(true);
    };

    const handleDelete = async () => {
        try {
            await deleteIndustryById({ id: industry.id }).unwrap();
            showSubmittedData("Industry deleted successfully", "success");
            refetchIndustries();
        } catch {
            showSubmittedData("Failed to delete industry", "error");
        } finally {
            setOpenDelete(false);
        }
    };

    const handleReassignAndDelete = async (subIndustryIds: string[]) => {
        try {
            if (!subIndustryIds?.length) {
                showSubmittedData("Select at least one sub-industry.", "error");
                return;
            }

            await deleteIndustryAndReassign({
                industryId: industry.id,
                sub_industries: subIndustryIds,
            }).unwrap();

            showSubmittedData("Reassigned and industry deleted", "success");
            refetchIndustries();
        } catch {
            showSubmittedData("Failed to reassign & delete industry", "error");
        } finally {
            setOpenReassignDelete(false);
        }
    };

    return (
        <>
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0" aria-label="Open actions">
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

                    <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={onDeleteClick}>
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

            <AssignIndustryModal
                open={openReassignDelete}
                onOpenChange={setOpenReassignDelete}
                fromIndustryName={industry.industry_name}
                assignedCount={assignedCount}
                excludeIndustryId={industry.id}
                onConfirm={handleReassignAndDelete}
            />

            <IndustryModal
                mode="edit"
                open={openEdit}
                onOpenChange={setOpenEdit}
                defaultValues={{
                    industry_name: industry.industry_name,
                    sub_industries: industry.sub_industries.map((sub) => ({ title: sub.title })),
                }}
                onSubmit={async (data: CreateIndustryPayload) => {
                    try {
                        await updateIndustry({ id: industry.id, payload: data }).unwrap();
                        showSubmittedData("Industry updated successfully", "success");
                        refetchIndustries();
                    } catch {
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
