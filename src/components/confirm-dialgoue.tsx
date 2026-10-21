import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
   AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import * as React from "react";

// Props for the confirmation dialog component
export interface ConfirmDialogProps {
   trigger: React.ReactNode;
   title: string;
   description?: string;
   confirmText?: string;
   cancelText?: string;
   onConfirm: () => void | Promise<void>;
   loading?: boolean;
   variant?: "warning" | "success";
   open?: boolean;
   onOpenChange?: (open: boolean) => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
   trigger,
   title,
   description,
   confirmText = "Confirm",
   cancelText = "Cancel",
   onConfirm,
   loading = false,
   variant = "warning",
   open,
   onOpenChange,
}) => {
   const iconClass = variant === "success" ? "text-green-600" : "text-orange-600";
   const Icon = variant === "success" ? CheckCircle2 : AlertCircle;

   return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
         <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
         <AlertDialogContent>
            <AlertDialogHeader>
               <div className="flex items-center gap-3">
                  <Icon className={`h-6 w-6 ${iconClass}`} />
                  <AlertDialogTitle>{title}</AlertDialogTitle>
               </div>
               {description && (
                  <AlertDialogDescription className="pt-2">
                     {description}
                  </AlertDialogDescription>
               )}
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-4">
               <AlertDialogCancel disabled={loading}>{cancelText}</AlertDialogCancel>
               <AlertDialogAction
                  onClick={(e) => {
                     e.preventDefault();
                     onConfirm();
                  }}
                  disabled={loading}
                  className={
                     variant === "success"
                        ? "bg-green-600 hover:bg-green-700"
                        : undefined
                  }
               >
                  {loading ? "Processing..." : confirmText}
               </AlertDialogAction>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
};