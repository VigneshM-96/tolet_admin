import type { User } from "@/common/user.interface";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/delete-modal";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
    useDeleteUserByIdMutation,
    useToggleUserStatusMutation,
} from "@/redux/store/endpoints/usersEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Eye, Trash, UserCheck, UserX } from "lucide-react";
import { useState } from "react";
import { ACTION_COLORS } from "@/constants/action-colors";
import { cn } from "@/lib/utils";
import UserViewModal from "./user-view";

const ActionCell = ({
    user,
    refetchUsers,
}: {
    user: User;
    refetchUsers: () => void;
}) => {
    const [toggleUserStatus, { isLoading: isToggling }] =
        useToggleUserStatusMutation();
    const [deleteUserById, { isLoading: isDeleting }] =
        useDeleteUserByIdMutation();

    const [openDelete, setOpenDelete] = useState(false);
    const [openView, setOpenView] = useState(false);
    //@ts-ignore
    const isActive = user?.is_active === "true";
    const busy = isToggling || isDeleting;

    const handleToggleStatus = async () => {
        if (!user?.id || busy) return;

        try {
            await toggleUserStatus({ id: user.id }).unwrap();
            showSubmittedData(
                isActive ? "User deactivated successfully" : "User activated successfully",
                "success"
            );
            refetchUsers();
        } catch {
            showSubmittedData("Failed to update user status", "error");
        }
    };

    const handleDelete = async () => {
        if (!user?.id || busy) return;

        try {
            await deleteUserById({ id: user.id }).unwrap();
            showSubmittedData("User deleted successfully", "success");
            setOpenDelete(false);
            refetchUsers();
        } catch (error) {
            //@ts-expect-error
            showSubmittedData(error?.data?.message, "error");
        }
    };

    return (
        <div className="flex items-center justify-end gap-1">
            {/* View */}
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        size="icon"
                        variant="ghost"
                        disabled={!user?.id}
                        onClick={() => setOpenView(true)}
                        className={cn(
                            "h-8 w-8",
                            ACTION_COLORS.view.text,
                            ACTION_COLORS.view.hover
                        )}
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>View user</TooltipContent>
            </Tooltip>

            <UserViewModal
                open={openView}
                onOpenChange={setOpenView}
                id={user?.id}
            />

            {/* Activate / Deactivate */}
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        size="icon"
                        variant="ghost"
                        disabled={busy}
                        onClick={handleToggleStatus}
                        className={cn(
                            "h-8 w-8",
                            isActive
                                ? ACTION_COLORS.deactivate.text
                                : ACTION_COLORS.activate.text,
                            isActive
                                ? ACTION_COLORS.deactivate.hover
                                : ACTION_COLORS.activate.hover
                        )}
                    >
                        {isActive ? (
                            <UserX className="h-4 w-4" />
                        ) : (
                            <UserCheck className="h-4 w-4" />
                        )}
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    {isActive ? "Deactivate user" : "Activate user"}
                </TooltipContent>
            </Tooltip>

            {/* Delete */}
            <DeleteModal
                open={openDelete}
                onOpenChange={setOpenDelete}
                trigger={
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                size="icon"
                                variant="ghost"
                                disabled={busy}
                                onClick={() => setOpenDelete(true)}
                                className={cn(
                                    "h-8 w-8",
                                    ACTION_COLORS.delete.text,
                                    ACTION_COLORS.delete.hover
                                )}
                            >
                                <Trash className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete user</TooltipContent>
                    </Tooltip>
                }
                title="Delete User"
                description="Are you sure you want to delete this user? This action cannot be undone."
                onDelete={handleDelete}
            />
        </div>
    );
};

export default ActionCell;
