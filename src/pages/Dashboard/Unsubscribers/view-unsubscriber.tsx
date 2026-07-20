import type { UnsubscriberItem } from "@/common/unsubscribers.interface";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetUnsubscriberByIdQuery } from "@/redux/store/endpoints/unsubscribersEndpoints";

import { ChartPie, Mail, MessageSquare, User } from "lucide-react";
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

export default function UnsubscriberViewModal({
  open,
  onOpenChange,
  id,
}: Props) {
  const {
    data: res,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetUnsubscriberByIdQuery({ id: String(id) }, { skip: !open || !id });

  const unsubscriber: UnsubscriberItem | undefined = res?.data;
  const loading = isLoading || isFetching;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[calc(100%-2rem)] sm:min-w-4xl sm:max-w-4xl p-0">
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <DialogTitle>Unsubscriber Details</DialogTitle>
              <div className="text-sm text-muted-foreground">
                View unsubscriber info and reason.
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
                Failed to load unsubscriber details.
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

          {!loading && !isError && unsubscriber && (
            <div className="space-y-6">
              <Section title="Contact">
                <InfoRow
                  icon={User}
                  label="Name"
                  value={unsubscriber.name || "-"}
                />
                <InfoRow
                  icon={Mail}
                  label="Email"
                  value={unsubscriber.email || "-"}
                />
                <InfoRow
                  icon={ChartPie}
                  label="Status"
                  value={unsubscriber.status || "-"}
                />
              </Section>

              {unsubscriber?.reason && (
                <Section title="Reason">
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MessageSquare className="mt-0.5 h-4 w-4" />
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {unsubscriber.reason ?? "-"}
                    </div>
                  </div>
                </Section>
              )}
            </div>
          )}

          {!loading && !isError && !unsubscriber && (
            <div className="rounded-lg bg-muted/30 p-6 text-sm text-muted-foreground">
              No unsubscriber data found.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
