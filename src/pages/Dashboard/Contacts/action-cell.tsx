import type { ContactUsItem } from "@/common/contact.interface";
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
import { useDeleteAdminContactUsMutation, useUpdateAdminContactUsMutation } from "@/redux/store/endpoints/contactEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { ReplyContactModal } from "./reply-contact";
import { ViewContactModal } from "./view-modal";

interface ActionCellProps {
    contact: ContactUsItem;
    refetchContacts: () => void;
}

const ActionCell = ({ contact, refetchContacts }: ActionCellProps) => {
    const [deleteContactUs] = useDeleteAdminContactUsMutation();
    const [updateContactUs] = useUpdateAdminContactUsMutation();

    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [openView, setOpenView] = useState(false);
    const [openReply, setOpenReply] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);

    const handleDelete = async () => {
        try {
            await deleteContactUs({ id: contact.id }).unwrap();
            showSubmittedData("Message deleted successfully", "success");
            refetchContacts();
        } catch {
            showSubmittedData("Failed to delete message", "error");
        } finally {
            setOpenDelete(false);
        }
    };

    const handleReply = async (reply_msg: string) => {
        try {
            await updateContactUs({
                id: contact.id,
                body: { is_replied: true, reply_msg },
            }).unwrap();
            showSubmittedData("Reply saved successfully", "success");
            refetchContacts();
        } catch {
            showSubmittedData("Failed to save reply", "error");
        } finally {
            setOpenReply(false);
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
                            setOpenView(true);
                        }}
                    >
                        View
                    </DropdownMenuItem>

                    <DropdownMenuItem
                        onClick={() => {
                            setDropdownOpen(false);
                            setOpenReply(true);
                        }}
                    >
                        Reply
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

            <ViewContactModal open={openView} onOpenChange={setOpenView} id={contact.id} />

            <ReplyContactModal
                open={openReply}
                onOpenChange={setOpenReply}
                contact={contact}
                onSubmit={handleReply}
            />

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete Contact Message"
                description={`Are you sure you want to delete "${contact.first_name} ${contact.last_name}"? This action cannot be undone.`}
                onDelete={handleDelete}
            />
        </>
    );
};

export default ActionCell;
