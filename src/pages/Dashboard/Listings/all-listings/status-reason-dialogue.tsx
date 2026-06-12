import type { Status } from "@/common/listing.interface";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type NeedsReasonStatus = Extract<Exclude<Status, "">, "rejected" | "suspended">;

type Props = {
   open: boolean;
   status: NeedsReasonStatus | null;
   loading?: boolean;

   value: string;
   onChange: (v: string) => void;

   hideFromWebsite: boolean;
   onHideChange: (v: boolean) => void;

   onClose: () => void;
   onSubmit: () => void;
};

export function StatusReasonDialog({
   open,
   status,
   value,
   loading = false,
   onChange,
   hideFromWebsite,
   onHideChange,
   onClose,
   onSubmit,
}: Props) {
   if (!status) return null;

   const title = status === "rejected" ? "Reject listing" : "Suspend listing";

   const description =
      status === "rejected"
         ? "Write a reason. This will be shown to the listing owner."
         : "Write a reason for suspension. This will be shown to the listing owner.";

   return (
      <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
         <DialogContent className="sm:max-w-lg">
            <DialogHeader>
               <DialogTitle>{title}</DialogTitle>
               <DialogDescription>{description}</DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
               <Input
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="Reason (optional)"
                  disabled={loading}
               />

               <div className="rounded-md border bg-muted/30 px-3 py-3">
                  <p className="text-sm font-medium">
                     Do you want to hide this listing from the website?
                  </p>

                  <label className="mt-2 flex items-center gap-2 text-sm">
                     <Checkbox
                        checked={hideFromWebsite}
                        onCheckedChange={(v) => onHideChange(Boolean(v))}
                        disabled={loading}
                     />
                     <span>Yes, hide this listing</span>
                  </label>
               </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
               <Button variant="outline" onClick={onClose} disabled={loading}>
                  Cancel
               </Button>
               <Button onClick={onSubmit} disabled={loading}>
                  {loading ? "Submitting..." : "Submit"}
               </Button>
            </div>
         </DialogContent>
      </Dialog>
   );
}
