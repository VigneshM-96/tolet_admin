import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import * as React from "react";

type ConfirmModalTone = "default" | "danger";

type ConfirmModalProps = {
   open: boolean;
   onOpenChange: (open: boolean) => void;

   title?: string;
   description?: React.ReactNode;

   confirmText?: string;
   cancelText?: string;

   tone?: ConfirmModalTone;
   loading?: boolean;

   onConfirm: () => Promise<void> | void;
};
//Confirm Modal Component
export function ConfirmModal({
   open,
   onOpenChange,
   title = "Are you sure?",
   description = "This action cannot be undone.",
   confirmText = "Confirm",
   cancelText = "Cancel",
   tone = "default",
   loading = false,
   onConfirm,
}: ConfirmModalProps) {
   const handleConfirm = async () => {
      await onConfirm();
   };

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-md rounded-xl">
            <DialogHeader>
               <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
               <DialogDescription className="text-sm">{description}</DialogDescription>
            </DialogHeader>

            <DialogFooter className="gap-2 sm:gap-2">
               <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={loading}
               >
                  {cancelText}
               </Button>

               <Button
                  type="button"
                  variant={tone === "danger" ? "destructive" : "default"}
                  onClick={handleConfirm}
                  disabled={loading}
               >
                  {confirmText}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}