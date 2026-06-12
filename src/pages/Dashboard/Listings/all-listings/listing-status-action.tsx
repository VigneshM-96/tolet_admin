import type { ListingStatusUpdatePayload, Status } from "@/common/listing.interface";
import {
   DropdownMenuGroup,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useUpdateListingStatusMutation } from "@/redux/store/endpoints/listingEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Check, Clock, Eye, Pause, Star, X } from "lucide-react";
import * as React from "react";
import { StatusReasonDialog } from "./status-reason-dialogue";
import ListingViewModal from "./view-modal";

type Props = {
   id: string;
   busy?: boolean;
   onDone?: () => void;
};

type NeedsReasonStatus = Extract<Exclude<Status, "">, "rejected" | "suspended">;

export function ListingActionsMenuItems({ id, busy = false, onDone }: Props) {
   const [openView, setOpenView] = React.useState(false);

   const [updateListingStatus, { isLoading }] = useUpdateListingStatusMutation();
   const submitting = busy || isLoading;

   const [openReason, setOpenReason] = React.useState(false);
   const [pendingStatus, setPendingStatus] = React.useState<NeedsReasonStatus | null>(null);
   const [reason, setReason] = React.useState("");
   const [isHide, setIsHide] = React.useState(false);

   const resetReasonState = () => {
      setReason("");
      setIsHide(false);
      setPendingStatus(null);
   };

   const updateStatus = async (
      newStatus: Exclude<Status, "">,
      notice?: string,
      isHide?: boolean
   ) => {
      if (!id || submitting) return;

      const payload: ListingStatusUpdatePayload = {
         listing_status: newStatus,
         ...(typeof notice === "string" && notice.length ? { notice } : {}),
         ...(typeof isHide === "boolean" ? { isHide } : {}),
      };

      await updateListingStatus({ id, body: payload }).unwrap();
   };

   const handleQuickStatus = async (status: Exclude<Status, "">) => {
      if (!id || submitting) return;

      try {
         await updateStatus(status);
         showSubmittedData("Listing status updated successfully", "success");
         onDone?.();
      } catch {
         showSubmittedData("Failed to update listing status", "error");
      }
   };

   const openReasonDialog = (status: NeedsReasonStatus) => {
      resetReasonState();
      setPendingStatus(status);
      setOpenReason(true);
   };

   const submitWithReason = async () => {
      if (!pendingStatus) return;

      setOpenReason(false);

      try {
         await updateStatus(pendingStatus, reason.trim(), isHide);
         showSubmittedData("Listing status updated successfully", "success");
         queueMicrotask(() => onDone?.());
      } catch {
         showSubmittedData("Failed to update listing status", "error");
      } finally {
         resetReasonState();
      }
   };

   return (
      <>
         <DropdownMenuGroup>
            <DropdownMenuItem
               disabled={submitting || !id}
               onSelect={(e) => {
                  e.preventDefault();
                  setOpenView(true);
               }}
            >
               <Eye className="mr-2 h-4 w-4" />
               View
            </DropdownMenuItem>
         </DropdownMenuGroup>

         <DropdownMenuSeparator />

         <DropdownMenuGroup>
            <DropdownMenuLabel>Status</DropdownMenuLabel>

            <DropdownMenuItem
               disabled={submitting}
               onSelect={(e) => {
                  e.preventDefault();
                  handleQuickStatus("approved");
               }}
            >
               <Check className="mr-2 h-4 w-4 text-emerald-600" />
               Approve
            </DropdownMenuItem>

            <DropdownMenuItem
               disabled={submitting}
               onSelect={(e) => {
                  e.preventDefault();
                  openReasonDialog("rejected");
               }}
            >
               <X className="mr-2 h-4 w-4 text-rose-600" />
               Reject
            </DropdownMenuItem>

            <DropdownMenuItem
               disabled={submitting}
               onSelect={(e) => {
                  e.preventDefault();
                  openReasonDialog("suspended");
               }}
            >
               <Pause className="mr-2 h-4 w-4 text-amber-600" />
               Suspend
            </DropdownMenuItem>

            <DropdownMenuItem
               disabled={submitting}
               onSelect={(e) => {
                  e.preventDefault();
                  handleQuickStatus("featured");
               }}
            >
               <Star className="mr-2 h-4 w-4 text-primary" />
               Feature
            </DropdownMenuItem>

            <DropdownMenuItem
               disabled={submitting}
               onSelect={(e) => {
                  e.preventDefault();
                  handleQuickStatus("pending");
               }}
            >
               <Clock className="mr-2 h-4 w-4 text-sky-600" />
               Mark as Pending
            </DropdownMenuItem>
         </DropdownMenuGroup>

         <StatusReasonDialog
            open={openReason}
            status={pendingStatus}
            value={reason}
            loading={submitting}
            onChange={setReason}
            hideFromWebsite={isHide}
            onHideChange={setIsHide}
            onClose={() => {
               setOpenReason(false);
               resetReasonState();
            }}
            onSubmit={submitWithReason}
         />
         <ListingViewModal open={openView} onOpenChange={setOpenView} id={id} />
      </>
   );
}
