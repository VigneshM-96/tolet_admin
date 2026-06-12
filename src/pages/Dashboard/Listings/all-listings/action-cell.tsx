import type { ListingItem } from "@/common/listing.interface";
import { DeleteModal } from "@/components/delete-modal";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
    useDeleteListingByIdMutation
} from "@/redux/store/endpoints/listingEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import {
    MoreHorizontal,
    Trash2
} from "lucide-react";
import { useState } from "react";
import ListingViewModal from "./view-modal";
import { ListingActionsMenuItems } from "./listing-status-action";

interface ActionCellProps {
    listing: ListingItem;
    refetchListings: () => void;
}

const ListingActionCell = ({ listing, refetchListings }: ActionCellProps) => {
    const [deleteListing, { isLoading: isDeleting }] = useDeleteListingByIdMutation();

    const [openMenu, setOpenMenu] = useState(false);
    const [openView, setOpenView] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);

    const busy = isDeleting;

    const handleDelete = async () => {
        if (!listing?.id || busy) return;

        try {
            await deleteListing({ id: listing.id }).unwrap();
            showSubmittedData("Listing deleted successfully", "success");
            refetchListings();
        } catch {
            showSubmittedData("Failed to delete listing", "error");
        } finally {
            setOpenDelete(false);
        }
    };

    return (
        <>
            <DropdownMenu open={openMenu} onOpenChange={setOpenMenu}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={!listing?.id}>
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Actions</span>
                            </Button>
                        </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>Actions</TooltipContent>
                </Tooltip>

                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    <DropdownMenuGroup>
                        <ListingActionsMenuItems
                            id={listing.id}
                            busy={busy}
                            onDone={() => {
                                refetchListings();
                                setOpenMenu(false);
                            }}
                        />
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        disabled={busy}
                        onSelect={(e) => {
                            e.preventDefault();
                            setOpenMenu(false);
                            setOpenDelete(true);
                        }}
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <ListingViewModal open={openView} onOpenChange={setOpenView} id={listing.id} />

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete Listing"
                description="Are you sure you want to permanently delete this?"
                onDelete={handleDelete}
            />
        </>
    );
};

export default ListingActionCell;
