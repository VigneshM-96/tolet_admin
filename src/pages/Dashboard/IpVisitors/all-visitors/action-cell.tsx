import type { UserAccessLog } from "@/common/user.interface";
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
import { useDeleteVisitorsIPMutation } from "@/redux/store/endpoints/ipAccessEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { MoreHorizontal, Trash } from "lucide-react";
import { useState } from "react";

interface ActionCellProps {
    log: UserAccessLog;
    refetchLogs: () => void;
}

const ActionCell = ({ log, refetchLogs }: ActionCellProps) => {
    const [deleteVisitorsIP] = useDeleteVisitorsIPMutation();

    const [openDelete, setOpenDelete] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = async () => {
        try {
            await deleteVisitorsIP({ id: log.id }).unwrap();
            showSubmittedData("IP log deleted successfully", "success");
            refetchLogs();
            setOpenDelete(false);
        } catch (error) {
            console.error("Delete error:", error);
            showSubmittedData("Failed to delete IP log", "error");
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
                        className="text-destructive focus:text-destructive"
                        onSelect={(e) => {
                            e.preventDefault();
                            setDropdownOpen(false);
                            setOpenDelete(true);
                        }}
                    >
                        <Trash className="mr-2 h-4 w-4" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete IP Log"
                description={`Are you sure you want to delete "${log.ip}"? This action cannot be undone.`}
                onDelete={handleDelete}
            />
        </>
    );
};

export default ActionCell;
