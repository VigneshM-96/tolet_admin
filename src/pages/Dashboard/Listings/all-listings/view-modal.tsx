import type { ListingItem, Status } from "@/common/listing.interface";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeleteListingsBulkMutation,
  useGetListingByIdQuery,
  useUpdateListingsStatusBulkMutation,
} from "@/redux/store/endpoints/listingEndpoints";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import * as React from "react";
import { LeftRail, RightContent } from "./_components/listing-view-section";
import { Pill } from "./_components/listing-view-ui";
import { BulkActionsBar } from "./bulk-action-bar";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: string;
};

export default function ListingViewModal({ open, onOpenChange, id }: Props) {
  const { data, isLoading, isError, refetch } = useGetListingByIdQuery(
    { id },
    { skip: !open || !id },
  );

  const listing: ListingItem | undefined = data?.data;

  const [deleteBulk] = useDeleteListingsBulkMutation();
  const [updateStatusBulk, { isLoading: isUpdatingStatus }] =
    useUpdateListingsStatusBulkMutation();

  const [bulkNewStatus, setBulkNewStatus] = React.useState<Status | "">("");

  const selectedIds = React.useMemo(() => (id ? [id] : []), [id]);
  const selectedCount = id ? 1 : 0;

  const industriesLabel = React.useMemo(() => {
    if (!listing) return "-";
    if (listing.industries_data?.length)
      return listing.industries_data.map((x) => x.industry_name).join(", ");
    if (listing.industry?.length) return listing.industry.join(", ");
    return "-";
  }, [listing]);

  const subIndustriesLabel = React.useMemo(() => {
    if (!listing) return "-";
    if (listing.sub_industries_data?.length)
      return listing.sub_industries_data.map((x) => x.title).join(", ");
    if (listing.sub_industries?.length)
      return listing.sub_industries.join(", ");
    return "-";
  }, [listing]);

  const headerMeta = React.useMemo(() => {
    if (!listing) return [];
    const items: Array<{ icon: React.ReactNode; text: string }> = [];
    if (listing.location)
      items.push({
        icon: <MapPin className="h-4 w-4" />,
        text: listing.location,
      });
    if (listing.contact_email)
      items.push({
        icon: <Mail className="h-4 w-4" />,
        text: listing.contact_email,
      });
    if (listing.contact_phone)
      items.push({
        icon: <Phone className="h-4 w-4" />,
        text: listing.contact_phone,
      });
    return items;
  }, [listing]);

  // const latestEdit = React.useMemo(() => {
  //   const logs = listing?.editLog;
  //   if (!logs?.length) return null;
  //   return logs[logs.length - 1] as any;
  // }, [listing?.editLog]);

  const handleSingleStatusUpdate = async (
    notice?: string,
    isHide?: boolean,
  ) => {
    if (!selectedCount || !bulkNewStatus) return;

    try {
      await updateStatusBulk({
        ids: selectedIds,
        status: bulkNewStatus as Status,
        isAllSelected: false,
        ...(notice ? { notice } : {}),
        ...(typeof isHide === "boolean" ? { isHide } : {}),
      }).unwrap();

      setBulkNewStatus("");
      await refetch();
    } catch (err) {
      console.error("Status update failed:", err);
    }
  };

  const handleSingleDelete = async () => {
    if (!selectedCount) return;

    try {
      await deleteBulk({
        ids: selectedIds,
        isAllSelected: false,
      }).unwrap();

      setBulkNewStatus("");
      onOpenChange(false);
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  React.useEffect(() => {
    if (!open) setBulkNewStatus("");
  }, [open, id]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[calc(100%-2rem)] sm:max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex flex-col gap-2">
            <DialogTitle className="flex flex-wrap items-center gap-3">
              <span>Listing Details</span>

              {listing ? (
                <div className="flex items-center gap-2">
                  <Pill tone="primary">
                    <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                    {listing.status || "pending"}
                  </Pill>
                  <Pill>{listing.listing_status}</Pill>
                </div>
              ) : null}
            </DialogTitle>

            <DialogDescription className="flex flex-wrap items-center gap-3 border-b pb-3 border-dashed">
              {headerMeta.length ? (
                headerMeta.map((m, idx) => (
                  <span
                    key={`${m.text}-${idx}`}
                    className="inline-flex items-center gap-1 text-muted-foreground"
                  >
                    {m.icon}
                    {m.text}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground">
                  View all information for this listing.
                </span>
              )}

              <div className="ml-auto">
                <BulkActionsBar
                  showDelete={false}
                  selectedCount={selectedCount}
                  bulkNewStatus={bulkNewStatus}
                  setBulkNewStatus={setBulkNewStatus}
                  onStatusUpdate={handleSingleStatusUpdate}
                  onDelete={handleSingleDelete}
                  isUpdatingStatus={isUpdatingStatus}
                />
              </div>
            </DialogDescription>
            {/* {latestEdit ? (
              <LatestEditBanner
                title={formatText(latestEdit.field_details)}
                pills={
                  Array.isArray(latestEdit.changed_fields)
                    ? latestEdit.changed_fields
                    : []
                }
                timestamp={formatDateTime(latestEdit.timestamp)}
              />
            ) : null} */}
          </div>
        </DialogHeader>

        <div className="flex-1 min-h-0">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : isError ? (
            <div className="space-y-3">
              <p className="text-sm text-destructive">
                Failed to load listing details.
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : listing ? (
            <div className="h-full overflow-auto pr-1">
              <div className="grid gap-4 lg:grid-cols-[minmax(260px,380px)_1fr]">
                <LeftRail
                  listing={listing}
                  industriesLabel={industriesLabel}
                  subIndustriesLabel={subIndustriesLabel}
                />

                <RightContent
                  listing={listing}
                  industriesLabel={industriesLabel}
                  subIndustriesLabel={subIndustriesLabel}
                />
              </div>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
