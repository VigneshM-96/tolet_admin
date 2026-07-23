import type { LocationItem } from "@/common/location.interface";
import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetLocationByIdQuery } from "@/redux/store/endpoints/locationEndpoints";
import {
   Calendar,
   Compass,
   Globe,
   Hash,
   LocateFixed,
   Map,
   MapPin,
   Navigation,
} from "lucide-react";
import * as React from "react";

type Props = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   id?: string | null;
};

const InfoRow = ({
   icon: Icon,
   label,
   value,
}: {
   icon: React.ElementType;
   label: string;
   value?: React.ReactNode;
}) => (
   <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-4 py-2">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
         <Icon className="h-4 w-4" />
         <span>{label}</span>
      </div>
      <div className="col-span-2 text-sm font-medium break-words">
         {value ?? "-"}
      </div>
   </div>
);

const Section = ({
   title,
   children,
}: {
   title: string;
   children: React.ReactNode;
}) => (
   <div className="rounded-lg bg-muted/30 p-4">
      <div className="mb-3 text-sm font-semibold">{title}</div>
      {children}
   </div>
);

const formatMaybeNumber = (v: unknown) => {
   if (v === null || v === undefined) return "-";
   if (typeof v === "number" && Number.isFinite(v)) return v;
   const n = Number(v);
   return Number.isFinite(n) ? n : "-";
};

export default function LocationViewModal({ open, onOpenChange, id }: Props) {
   const { data: res, isLoading, isFetching, isError, refetch } =
      useGetLocationByIdQuery({ id: String(id) }, { skip: !open || !id });

   const location: LocationItem | undefined = res?.data;
   const loading = isLoading || isFetching;

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="w-full max-w-[calc(100%-2rem)] sm:min-w-4xl sm:max-w-4xl p-0 overflow-hidden">
            <DialogHeader className="border-b px-6 py-4">
               <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                     <DialogTitle>Location Details</DialogTitle>
                     <div className="text-sm text-muted-foreground">
                        View full location information.
                     </div>
                  </div>
               </div>
               <div className="mt-4 h-1 w-full rounded-full bg-gradient-to-r from-primary/30 via-primary/10 to-transparent" />
            </DialogHeader>

            <div className="max-h-[75vh] overflow-y-auto px-6 py-5">
               {loading && (
                  <div className="space-y-4">
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-56" />
                        <Skeleton className="h-3 w-72" />
                     </div>
                     <div className="space-y-3">
                        <Skeleton className="h-28 w-full rounded-lg" />
                        <Skeleton className="h-28 w-full rounded-lg" />
                        <Skeleton className="h-32 w-full rounded-lg" />
                     </div>
                  </div>
               )}

               {!loading && isError && (
                  <div className="rounded-lg bg-muted/30 p-6 space-y-3">
                     <div className="text-sm font-medium">
                        Failed to load location details.
                     </div>
                     <div className="text-sm text-muted-foreground">
                        Please try again.
                     </div>
                     <div className="flex gap-2">
                        <Button variant="outline" onClick={() => refetch()}>
                           Retry
                        </Button>
                        <Button variant="ghost" onClick={() => onOpenChange(false)}>
                           Close
                        </Button>
                     </div>
                  </div>
               )}

               {!loading && !isError && location && (
                  <div className="space-y-6">
                     <Section title="Basic Information">
                        <InfoRow icon={MapPin} label="Locality" value={location.locality} />
                        <InfoRow icon={Hash} label="Postcode" value={location.postcode} />
                        <InfoRow icon={Globe} label="State" value={location.state} />
                        <InfoRow icon={Hash} label="Location ID" value={location.id} />
                     </Section>

                     <Section title="Statistical Areas (2021)">
                        <InfoRow icon={MapPin} label="SA1" value={location.SA1_NAME_2021 || "-"} />
                        <InfoRow icon={MapPin} label="SA2" value={location.SA2_NAME_2021 || "-"} />
                        <InfoRow icon={MapPin} label="SA3" value={location.SA3_NAME_2021 || "-"} />
                        <InfoRow icon={MapPin} label="SA4" value={location.SA4_NAME_2021 || "-"} />
                     </Section>

                     <Section title="Coordinates">
                        <InfoRow
                           icon={Compass}
                           label="Latitude"
                           value={formatMaybeNumber((location as any).lat)}
                        />
                        <InfoRow
                           icon={Compass}
                           label="Longitude"
                           value={formatMaybeNumber((location as any).long)}
                        />
                        <InfoRow
                           icon={LocateFixed}
                           label="Latitude (Precise)"
                           value={formatMaybeNumber((location as any).Lat_precise)}
                        />
                        <InfoRow
                           icon={LocateFixed}
                           label="Longitude (Precise)"
                           value={formatMaybeNumber((location as any).Long_precise)}
                        />
                     </Section>

                     <Section title="Region & Classification">
                        <InfoRow
                           icon={Map}
                           label="LGA Region"
                           value={(location as any).lgaregion || "-"}
                        />
                        <InfoRow
                           icon={Hash}
                           label="LGA Code"
                           value={(location as any).lgacode || "-"}
                        />
                        <InfoRow
                           icon={Navigation}
                           label="RA 2021 Name"
                           value={(location as any).RA_2021_NAME || "-"}
                        />
                     </Section>

                     <Section title="Metadata">
                        <InfoRow
                           icon={Calendar}
                           label="Created At"
                           value={new Date(location.created_at).toLocaleString()}
                        />
                        <InfoRow
                           icon={Calendar}
                           label="Updated At"
                           value={new Date(location.updated_at).toLocaleString()}
                        />
                     </Section>
                  </div>
               )}

               {!loading && !isError && !location && (
                  <div className="rounded-lg bg-muted/30 p-6 text-sm text-muted-foreground">
                     No location data found.
                  </div>
               )}
            </div>
         </DialogContent>
      </Dialog>
   );
}