import type { IndustryResponse } from "@/common/industry.interface";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { useDeleteSubIndustryAndReassignMutation, useGetAllIndustriesQuery } from "@/redux/store/endpoints/industryEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { ArrowLeft, MoreVertical, Trash2 } from "lucide-react";
import * as React from "react";
import { MultiIndustrySelect } from "./industry-multi-single";
type Props = {
   open: boolean;
   onOpenChange: (v: boolean) => void;

   industry: IndustryResponse;

   refetchIndustries: () => void;
   getAssignedCount?: (subIndustryId: string) => number;
};

type Step = "list" | "reassign";

export function SubIndustriesModal({
   open,
   onOpenChange,
   industry,
   refetchIndustries,
}: Props) {
   const [deleteSubIndustryAndReassign, { isLoading: isDeleting }] =
      useDeleteSubIndustryAndReassignMutation();

   const { data, isLoading: isIndustriesLoading } = useGetAllIndustriesQuery();

   const industries = React.useMemo(() => {
      return (data?.data ?? []).filter((x: IndustryResponse) => x.id !== industry.id);
   }, [data?.data, industry.id]);

   const [step, setStep] = React.useState<Step>("list");
   const [selectedSubId, setSelectedSubId] = React.useState<string | null>(null);
   const [selectedSubIndustryIds, setSelectedSubIndustryIds] = React.useState<string[]>([]);

   const selectedSub = React.useMemo(() => {
      if (!selectedSubId) return null;
      return industry.sub_industries.find((s) => s.id === selectedSubId) ?? null;
   }, [industry.sub_industries, selectedSubId]);

   const reset = React.useCallback(() => {
      setStep("list");
      setSelectedSubId(null);
      setSelectedSubIndustryIds([]);
   }, []);

   React.useEffect(() => {
      if (!open) reset();
   }, [open, reset]);

   const onDeleteClick = (subId: string) => {
      setSelectedSubId(subId);
      setSelectedSubIndustryIds([]);
      setStep("reassign");
   };

   const backToList = () => {
      setStep("list");
      setSelectedSubId(null);
      setSelectedSubIndustryIds([]);
   };

   const handleReassignAndDelete = async () => {
      if (!selectedSub || selectedSubIndustryIds.length === 0) return;

      try {
         await deleteSubIndustryAndReassign({
            industry_id: industry.id,
            sub_industry_id: selectedSub.id,
            sub_industries: selectedSubIndustryIds,
         }).unwrap();

         showSubmittedData("Sub-industry deleted successfully", "success");
         refetchIndustries();
         backToList();
      } catch {
         showSubmittedData("Failed to delete sub-industry", "error");
      }
   };

   const subs = industry.sub_industries;

   return (
      <Dialog
         open={open}
         onOpenChange={(v) => {
            onOpenChange(v);
            if (!v) reset();
         }}
      >
         <DialogContent className="sm:max-w-[720px] max-h-[85vh] overflow-y-auto rounded-2xl">
            <DialogHeader>
               <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                     <DialogTitle className="text-xl font-semibold truncate flex items-center gap-2">
                        {step === "reassign" ? (
                           <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="shrink-0 border-none p-0"
                              onClick={backToList}
                           >
                              <ArrowLeft className="h-4 w-4 mr-2" />
                              Back
                           </Button>
                        ) : null}
                        {step === 'reassign' && <MoreVertical className="h-4 w-4 mr-2" />}
                        {industry.industry_name}
                     </DialogTitle>
                     <DialogDescription className="mt-1">
                        {step === "list"
                           ? `Manage sub-industries (${subs.length})`
                           : selectedSub
                              ? `Reassign before delete • "${selectedSub.title}"`
                              : "Reassign before delete"}
                     </DialogDescription>
                  </div>
               </div>
            </DialogHeader>

            {step === "list" ? (
               subs.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No sub-industries found.</div>
               ) : (
                  <div className="flex flex-wrap gap-2">
                     {subs.map((sub) => (
                        <Badge
                           key={sub.id}
                           variant="secondary"
                           className="flex items-center gap-1.5 pr-1.5 py-1 rounded-full"
                           title={sub.title}
                        >
                           <span className="max-w-[420px] truncate text-xs">{sub.title}</span>
                           <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 rounded-full hover:bg-background/60 text-destructive"
                              onClick={() => onDeleteClick(sub.id)}
                              aria-label={`Delete ${sub.title}`}
                           >
                              <Trash2 className="h-3.5 w-3.5" />
                           </Button>
                        </Badge>
                     ))}
                  </div>
               )
            ) : null}

            {step === "reassign" ? (
               <div className="space-y-4">
                  <div className="rounded-md border p-3 bg-primary/2">
                     <div className="text-sm">
                        {selectedSub ? (
                           <>
                              <span className="font-medium">Deleting:</span>{" "}
                              <span className="font-medium">“{selectedSub.title}”</span>
                           </>
                        ) : (
                           <span className="text-muted-foreground">Select a sub-industry first.</span>
                        )}
                     </div>
                  </div>

                  <MultiIndustrySelect
                     label="Select sub-industries *"
                     value={selectedSubIndustryIds}
                     onChange={setSelectedSubIndustryIds}
                     industries={industries}
                     isLoading={isIndustriesLoading}
                     placeholder="Select up to 3 sub-industries..."
                  />

                  <div className="flex justify-end gap-2 pt-1">
                     <Button variant="outline" onClick={backToList} disabled={isDeleting}>
                        Cancel
                     </Button>
                     <Button
                        variant="destructive"
                        disabled={selectedSubIndustryIds.length === 0 || !selectedSub || isDeleting}
                        onClick={handleReassignAndDelete}
                     >
                        Reassign & Delete
                     </Button>
                  </div>
               </div>
            ) : null}

            {step === "list" ? (
               <div className="flex justify-end pt-2">
                  <Button variant="outline" onClick={() => onOpenChange(false)}>
                     Close
                  </Button>
               </div>
            ) : null}
         </DialogContent>
      </Dialog>
   );
}
