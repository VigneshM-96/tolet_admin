import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { RefreshCcwDot } from "lucide-react";
import { memo } from "react";

export const PendingEditsPill = memo(({ show }: { show?: boolean }) => {
   if (!show) return null;

   return (
      <TooltipProvider delayDuration={120}>
         <Tooltip>
            <TooltipTrigger asChild>
               <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background">
                  <RefreshCcwDot  className="h-4 w-4 text-blue-500"/>
               </span>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
               Edit requested
            </TooltipContent>
         </Tooltip>
      </TooltipProvider>
   );
});
PendingEditsPill.displayName = "PendingEditsPill";
