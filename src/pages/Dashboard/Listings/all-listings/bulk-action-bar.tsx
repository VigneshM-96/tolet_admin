import type { Status } from "@/common/listing.interface";
import { ConfirmDialog } from "@/components/confirm-dialgoue";
import { DeleteModal } from "@/components/delete-modal";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { StatusReasonDialog } from "./status-reason-dialogue";
import { useSelector } from "react-redux";
import { selectRole } from "@/redux/api/authSlice";

type NeedsReasonStatus = Extract<Exclude<Status, "">, "rejected" | "suspended">;

type Props = {
  selectedCount?: number;
  bulkNewStatus: Status | "";
  setBulkNewStatus: (v: Status | "") => void;
  onStatusUpdate: (notice?: string, isHide?: boolean) => Promise<void>;
  onDelete: () => Promise<void>;
  isUpdatingStatus: boolean;
  showDelete?: boolean;
  isDeleting?: boolean;
};

export const BulkActionsBar = ({
  selectedCount,
  bulkNewStatus,
  setBulkNewStatus,
  onStatusUpdate,
  onDelete,
  isUpdatingStatus,
  isDeleting,
  showDelete = true,
}: Props) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isManager = useSelector(selectRole) === "manager";

  const [reasonOpen, setReasonOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<NeedsReasonStatus | null>(
    null,
  );
  const [reason, setReason] = useState("");
  const [isHide, setIsHide] = useState(false);
  const isProcessing = isUpdatingStatus || isDeleting;

  const resetReasonState = () => {
    setReason("");
    setIsHide(false);
    setPendingStatus(null);
  };

  const getStatusLabel = (status: Status) => {
    switch (status) {
      case "approved":
        return "Approve";
      case "rejected":
        return "Reject";
      case "suspended":
        return "Suspend";
      case "featured":
        return "Feature";
      default:
        return status;
    }
  };

  useEffect(() => {
    if (!bulkNewStatus || isUpdatingStatus) return;

    if (bulkNewStatus === "rejected" || bulkNewStatus === "suspended") {
      setPendingStatus(bulkNewStatus);
      setReasonOpen(true);
    } else {
      setConfirmOpen(true);
    }
  }, [bulkNewStatus, isUpdatingStatus]);

  useEffect(() => {
    if (selectedCount === 0) {
      setBulkNewStatus("");
      setConfirmOpen(false);
      setReasonOpen(false);
      resetReasonState();
    }
  }, [selectedCount]);

  const handleConfirm = async () => {
    setConfirmOpen(false);
    setBulkNewStatus("");
    await onStatusUpdate();
  };

  const submitWithReason = async () => {
    if (!pendingStatus) return;

    setReasonOpen(false);
    await onStatusUpdate(reason.trim() || undefined, isHide);
    resetReasonState();
    setBulkNewStatus("");
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Select
        value={bulkNewStatus}
        onValueChange={(v) => setBulkNewStatus(v as Status)}
        disabled={isProcessing}
      >
        <SelectTrigger className="w-full sm:w-48 h-9 text-sm">
          <SelectValue placeholder="Change status…" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="approved">Approve</SelectItem>
          <SelectItem value="rejected">Reject</SelectItem>
          {!isManager && <SelectItem value="suspended">Suspend</SelectItem>}
          {!isManager && <SelectItem value="featured">Feature</SelectItem>}
        </SelectContent>
      </Select>

      {bulkNewStatus && !reasonOpen && (
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={(open) => {
            setConfirmOpen(open);
            if (!open) setBulkNewStatus("");
          }}
          trigger={<span />}
          title={`Set status to "${getStatusLabel(bulkNewStatus)}"?`}
          description={`This will update ${selectedCount} listing${
            selectedCount! > 1 ? "s" : ""
          }.`}
          confirmText={isUpdatingStatus ? "Applying…" : "Apply Status"}
          onConfirm={handleConfirm}
          loading={isUpdatingStatus}
          variant="success"
        />
      )}

      <StatusReasonDialog
        open={reasonOpen}
        status={pendingStatus}
        value={reason}
        loading={isUpdatingStatus}
        onChange={setReason}
        hideFromWebsite={isHide}
        onHideChange={setIsHide}
        onClose={() => {
          setReasonOpen(false);
          resetReasonState();
          setBulkNewStatus("");
        }}
        onSubmit={submitWithReason}
      />

      {showDelete && onDelete && !isManager && (
        <DeleteModal
          trigger={
            <Button variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete ({selectedCount})
            </Button>
          }
          title={`Delete ${selectedCount} listing${
            selectedCount! > 1 ? "s" : ""
          }?`}
          description="This action cannot be undone."
          onDelete={onDelete}
          loading={isDeleting}
        />
      )}
    </div>
  );
};
