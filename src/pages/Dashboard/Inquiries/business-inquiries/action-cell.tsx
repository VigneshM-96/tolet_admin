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
import { useDeleteBusinessInquiryByIdMutation } from "@/redux/store/endpoints/businessInquiryEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Eye, MoreHorizontal, Trash } from "lucide-react";
import { useMemo, useState } from "react";
import InquiryViewModal from "./view-inquiry";
import type { BusinessInquiry } from "@/common/business.inquiry.interface";

interface ActionCellProps {
    inquiry: BusinessInquiry;
    refetchInquiries: () => void;
}

const ActionCell = ({ inquiry, refetchInquiries }: ActionCellProps) => {
    const [deleteInquiryById] = useDeleteBusinessInquiryByIdMutation();

    const [openDelete, setOpenDelete] = useState(false);
    const [openView, setOpenView] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const contactName = useMemo(() => inquiry.name || "this inquiry", [inquiry.name]);

    const senderName = useMemo(() => {
        const fn = inquiry.sender?.first_name ?? "";
        const ln = inquiry.sender?.last_name ?? "";
        return `${fn} ${ln}`.trim() || inquiry.sender?.email || "Sender";
    }, [inquiry.sender]);

    const receiverName = useMemo(() => {
        const fn = inquiry.receiver?.first_name ?? "";
        const ln = inquiry.receiver?.last_name ?? "";
        return `${fn} ${ln}`.trim() || inquiry.receiver?.email || "Receiver";
    }, [inquiry.receiver]);

    const handleDelete = async () => {
        try {
            await deleteInquiryById({ id: inquiry.id }).unwrap();
            showSubmittedData("Inquiry deleted successfully", "success");
            refetchInquiries();
            setOpenDelete(false);
        } catch (error) {
            console.error("Delete error:", error);
            showSubmittedData("Failed to delete inquiry", "error");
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
                            setOpenView(true);
                        }}
                    >
                        <Eye className="mr-2 h-4 w-4" />
                        View
                    </DropdownMenuItem>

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

            <InquiryViewModal open={openView} onOpenChange={setOpenView} id={inquiry.id} />

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete Inquiry"
                description={`Are you sure you want to delete the inquiry from "${contactName}" (Sender: ${senderName} → Receiver: ${receiverName})? This action cannot be undone.`}
                onDelete={handleDelete}
            />
        </>
    );
};

export default ActionCell;
