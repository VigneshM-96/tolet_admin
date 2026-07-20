import type { InquiryItem } from "@/common/inquiry.interface";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetInquiryByIdQuery } from "@/redux/store/endpoints/listinginduiryEndpoints";

import { Calendar, Hash, Mail, MessageSquare, Phone, User } from "lucide-react";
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

export default function InquiryViewModal({ open, onOpenChange, id }: Props) {
  const {
    data: res,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetInquiryByIdQuery({ id: String(id) }, { skip: !open || !id });

  const inquiry: InquiryItem | undefined = res?.data;
  const loading = isLoading || isFetching;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[calc(100%-2rem)] sm:min-w-4xl sm:max-w-4xl p-0">
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <DialogTitle>Inquiry Details</DialogTitle>
              <div className="text-sm text-muted-foreground">
                View inquiry info and message.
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
                Failed to load inquiry details.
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

          {!loading && !isError && inquiry && (
            <div className="space-y-6">
              <Section title="Contact">
                <InfoRow
                  icon={User}
                  label="Name"
                  value={inquiry.contact_name}
                />
                <InfoRow
                  icon={Mail}
                  label="Email"
                  value={inquiry.contact_email}
                />
                <InfoRow
                  icon={Phone}
                  label="Phone"
                  value={inquiry.contact_phone}
                />
              </Section>

              <Section title="Inquiry">
                <InfoRow icon={Hash} label="Inquiry ID" value={inquiry.id} />
                <InfoRow
                  icon={Hash}
                  label="Listing ID"
                  value={inquiry.listing_id}
                />
                <InfoRow
                  icon={Hash}
                  label="Sender ID"
                  value={inquiry.sender_id}
                />
                <InfoRow
                  icon={Calendar}
                  label="Created At"
                  value={inquiry.created_at}
                />
                <InfoRow
                  icon={Calendar}
                  label="Updated At"
                  value={inquiry.updated_at}
                />

                {inquiry.listing?.business_title && (
                  <>
                    <Separator className="my-3" />
                    <InfoRow
                      icon={Hash}
                      label="Listing Title"
                      value={inquiry.listing.business_title}
                    />
                  </>
                )}
              </Section>

              <Section title="Message">
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MessageSquare className="mt-0.5 h-4 w-4" />
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {inquiry.message ?? "-"}
                  </div>
                </div>
              </Section>
            </div>
          )}

          {!loading && !isError && !inquiry && (
            <div className="rounded-lg bg-muted/30 p-6 text-sm text-muted-foreground">
              No inquiry data found.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
