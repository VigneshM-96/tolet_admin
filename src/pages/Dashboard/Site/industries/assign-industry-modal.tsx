import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { useGetAllIndustriesQuery } from "@/redux/store/endpoints/industryEndpoints";
import * as React from "react";
import { MultiIndustrySelect } from "./industry-multi-single";

type Props = {
   open: boolean;
   onOpenChange: (v: boolean) => void;

   fromIndustryName: string;
   assignedCount: number;
   excludeIndustryId: string;

   onConfirm: (subIndustryIds: string[]) => void | Promise<void>; 
};

export function AssignIndustryModal({
   open,
   onOpenChange,
   fromIndustryName,
   assignedCount,
   excludeIndustryId,
   onConfirm,
}: Props) {
   const { data, isLoading } = useGetAllIndustriesQuery();
   const industries = (data?.data ?? []).filter((x) => x.id !== excludeIndustryId);

   const [selectedSubIndustryIds, setSelectedSubIndustryIds] = React.useState<string[]>([]);

   React.useEffect(() => {
      if (!open) setSelectedSubIndustryIds([]);
   }, [open]);

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-[560px]">
            <DialogHeader>
               <DialogTitle>Reassign before delete</DialogTitle>
               <DialogDescription>
                  <span className="font-medium">{fromIndustryName}</span> has{" "}
                  <span className="font-medium tabular-nums">{assignedCount}</span> listing
                  {assignedCount === 1 ? "" : "s"}.
               </DialogDescription>
            </DialogHeader>

            <MultiIndustrySelect
               label="Select sub-industries *"
               value={selectedSubIndustryIds}
               onChange={setSelectedSubIndustryIds}
               industries={industries}
               isLoading={isLoading}
            />

            <DialogFooter className="gap-2 sm:gap-4">
               <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
               </Button>

               <Button
                  variant="destructive"
                  disabled={selectedSubIndustryIds.length === 0}
                  onClick={() => onConfirm(selectedSubIndustryIds)}
               >
                  Reassign & Delete
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
