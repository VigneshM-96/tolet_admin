import type { IndustryResponse } from "@/common/industry.interface";
import { Button } from "@/components/ui/button";
import { Layers } from "lucide-react";
import { useState } from "react";
import { SubIndustriesModal } from "./sub-industry-modal";

type Props = {
   industry: IndustryResponse;
   refetchIndustries: () => void;
};

export default function SubIndustriesCell({ industry, refetchIndustries }: Props) {
   const [open, setOpen] = useState(false);
   const count = industry.sub_industries.length;

   if (count === 0) return <span className="text-muted-foreground">—</span>;

   return (
      <>
         <Button
            type="button"
            variant="secondary"
            size="sm"
            className="h-8 rounded-full px-3 font-medium"
            onClick={() => setOpen(true)}
         >
            <Layers className="mr-2 h-4 w-4" />
            Sub-industries
            <span className="tabular-nums font-semibold">({count})</span>
         </Button>

         <SubIndustriesModal
            open={open}
            onOpenChange={setOpen}
            industry={industry}
            refetchIndustries={refetchIndustries}
         />
      </>
   );
}
