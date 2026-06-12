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
import { Eye, MoreHorizontal, Trash } from "lucide-react";
import { useState } from "react";

import { useDeleteUnsubscriberByIdMutation } from "@/redux/store/endpoints/unsubscribersEndpoints";
import type { UnsubscriberItem } from "@/common/unsubscribers.interface";
import UnsubscriberViewModal from "./view-unsubscriber";

interface ActionCellProps {
  unsubscriber: UnsubscriberItem;
  refetchUnsubscribers: () => void;
}

const ActionCell = ({
  unsubscriber,
  refetchUnsubscribers,
}: ActionCellProps) => {
  const [deleteUnsubscriberById] = useDeleteUnsubscriberByIdMutation();

  const [openDelete, setOpenDelete] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteUnsubscriberById({ id: unsubscriber.id }).unwrap();
      showSubmittedData("Unsubscriber deleted successfully", "success");
      refetchUnsubscribers();
      setOpenDelete(false);
    } catch (error) {
      console.error("Delete error:", error);
      showSubmittedData("Failed to delete unsubscriber", "error");
    }
  };

  const contactName = unsubscriber.email || "this unsubscriber";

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

      <UnsubscriberViewModal
        open={openView}
        onOpenChange={setOpenView}
        id={unsubscriber.id}
      />

      <DeleteModal
        open={openDelete}
        onOpenChange={setOpenDelete}
        title="Delete Unsubscriber"
        description={`Are you sure you want to delete the unsubscriber "${contactName}"? This action cannot be undone.`}
        onDelete={handleDelete}
      />
    </>
  );
};

export default ActionCell;
