import type { InquiryItem } from "@/common/inquiry.interface";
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
import { useDeleteInquiryByIdMutation } from "@/redux/store/endpoints/listinginduiryEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Eye, MoreHorizontal, Trash } from "lucide-react";
import { useState } from "react";
import InquiryViewModal from "./view-inquiry";

interface ActionCellProps {
  inquiry: InquiryItem;
  refetchInquiries: () => void;
}

const ActionCell = ({ inquiry, refetchInquiries }: ActionCellProps) => {
  const [deleteInquiryById] = useDeleteInquiryByIdMutation();

  const [openDelete, setOpenDelete] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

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

  const contactName = inquiry.contact_name || "this inquiry";
  const listingTitle = inquiry.listing?.business_title || inquiry.listing_id;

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

      <InquiryViewModal
        open={openView}
        onOpenChange={setOpenView}
        id={inquiry.id}
      />

      <DeleteModal
        open={openDelete}
        onOpenChange={setOpenDelete}
        title="Delete Inquiry"
        description={`Are you sure you want to delete the inquiry from "${contactName}" for "${listingTitle}"? This action cannot be undone.`}
        onDelete={handleDelete}
      />
    </>
  );
};

export default ActionCell;
