import type { LocationItem } from "@/common/location.interface";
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
import { Edit, Eye, MoreHorizontal, Trash } from "lucide-react";
import { useState } from "react";
import LocationViewModal from "./view-location";
import { useDeleteLocationByIdMutation } from "@/redux/store/endpoints/locationEndpoints";

interface ActionCellProps {
    location: LocationItem;
    refetchLocations: () => void;
    onEdit?: (location: LocationItem) => void; 
}

const ActionCell = ({
    location,
    refetchLocations,
    onEdit,
}: ActionCellProps) => {
    const [deleteLocationById] = useDeleteLocationByIdMutation();

    const [openDelete, setOpenDelete] = useState(false);
    const [openView, setOpenView] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = async () => {
        try {
            await deleteLocationById({ id: location.id }).unwrap();
            showSubmittedData("Location deleted successfully", "success");
            refetchLocations();
            setOpenDelete(false);
        } catch (error) {
            console.error("Delete error:", error);
            showSubmittedData("Failed to delete location", "error");
        }
    };

    const locationLabel = `${location.locality}, ${location.state} (${location.postcode})`;

    const handleEditClick = (e: Event) => {
        e.preventDefault();
        setDropdownOpen(false);
        onEdit?.(location);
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

                    <DropdownMenuItem onSelect={handleEditClick}>
                        <Edit className="mr-2 h-4 w-4" />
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
                        <Trash className="mr-2 h-4 w-4" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <LocationViewModal
                open={openView}
                onOpenChange={setOpenView}
                id={location.id}
            />

            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                title="Delete Location"
                description={`Are you sure you want to delete the location "${locationLabel}"? This action cannot be undone.`}
                onDelete={handleDelete}
            />
        </>
    );
};

export default ActionCell;