import type { ListingItem, Status } from "@/common/listing.interface";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  CircleDashed,
  PauseCircle,
  ShieldCheck,
  ShieldX,
  Star,
  XCircle,
} from "lucide-react";
import { memo } from "react";
import ListingActionCell from "./action-cell";
import { PendingEditsPill } from "./_components/pending-pill";

const statusConfig: Partial<
  Record<Status | "pending", { label: string; Icon: any; className: string }>
> = {
  approved: {
    label: "Approved",
    Icon: ShieldCheck,
    className: "text-green-600",
  },
  rejected: { label: "Rejected", Icon: ShieldX, className: "text-red-600" },
  featured: { label: "Featured", Icon: Star, className: "text-purple-600" },
  suspended: {
    label: "Suspended",
    Icon: PauseCircle,
    className: "text-yellow-600",
  },
  pending: { label: "Pending", Icon: CircleDashed, className: "text-gray-600" },
};

const StatusIcon = memo(({ status }: { status: Status | null | undefined }) => {
  const config = statusConfig[status ?? "pending"] ?? statusConfig.pending!;
  return (
    <TooltipProvider delayDuration={120}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background">
            <config.Icon className={`h-4 w-4 ${config.className}`} />
            <span className="sr-only">{config.label}</span>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" align="center">
          {config.label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});
StatusIcon.displayName = "StatusIcon";

const listingStatusConfig: Record<
  string,
  { label: string; Icon: any; className: string; badge: string }
> = {
  active: {
    label: "Active",
    Icon: CheckCircle2,
    className: "text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  sold: {
    label: "Sold",
    Icon: CheckCircle2,
    className: "text-blue-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  inactive: {
    label: "Inactive",
    Icon: XCircle,
    className: "text-gray-600",
    badge: "bg-gray-50 text-gray-700 border-gray-200",
  },
};

const ListingStatusBadge = memo(
  ({ value }: { value: ListingItem["listing_status"] | null | undefined }) => {
    const key = (value ?? "").toString().toLowerCase();
    const config =
      listingStatusConfig[key] ??
      ({
        label: value ?? "Unknown",
        Icon: CircleDashed,
        className: "text-slate-600",
        badge: "bg-slate-50 text-slate-700 border-slate-200",
      } as const);

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${config.badge}`}
      >
        <config.Icon className={`h-3.5 w-3.5 ${config.className}`} />
        {config.label}
      </span>
    );
  },
);

ListingStatusBadge.displayName = "ListingStatusBadge";

export const getColumns = (
  refetchListings: () => void,
  onSelectAll?: () => void,
  onClearSelection?: () => void,
): ColumnDef<ListingItem>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => {
          if (value) {
            onSelectAll?.();
          } else {
            onClearSelection?.();
          }
        }}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
    maxSize: 40,
  },
  {
    accessorKey: "business_title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 hover:bg-transparent"
        >
          Business
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="ml-2 h-4 w-4" />
          ) : (
            <ArrowUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      );
    },
    cell: ({ row }) => {
      const { business_title: title, user_email: email } = row.original;
      return (
        <div className="flex flex-col min-w-0">
          <div className="font-medium truncate max-w-[170px]" title={title}>
            {title}
          </div>
          <div
            className="text-xs text-muted-foreground truncate max-w-[170px]"
            title={email}
          >
            {email}
          </div>
        </div>
      );
    },
    size: 320,
    minSize: 260,
    maxSize: 360,
  },
  {
    accessorKey: "business_type",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 hover:bg-transparent"
        >
          Type
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="ml-2 h-4 w-4" />
          ) : (
            <ArrowUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      );
    },
    cell: ({ row }) => (
      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800 whitespace-nowrap">
        {row.original.business_type}
      </span>
    ),
    size: 150,
    maxSize: 180,
  },

  {
    accessorKey: "listing_status",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 hover:bg-transparent"
        >
          Listing Status
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="ml-2 h-4 w-4" />
          ) : (
            <ArrowUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      );
    },
    cell: ({ row }) => (
      <ListingStatusBadge value={row.original.listing_status} />
    ),
    size: 160,
    maxSize: 180,
  },

  {
    id: "status",
    header: "Approval Status",
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-2">
        <StatusIcon status={row.original.status} />
        <PendingEditsPill show={row.original.has_pending_edits} />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 140,
    maxSize: 160,
  },
  {
    accessorKey: "views",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 hover:bg-transparent"
        >
          Engagement
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="ml-2 h-4 w-4" />
          ) : (
            <ArrowUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      );
    },
    cell: ({ row }) => {
      const { views, enquiries } = row.original;
      return (
        <div className="flex flex-col items-start px-2">
          <span className="tabular-nums font-semibold">
            {views.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">
            {enquiries} enquiries
          </span>
        </div>
      );
    },
    size: 160,
    maxSize: 180,
  },
  {
    accessorKey: "duplicacyPercentage",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 hover:bg-transparent"
        >
          Duplicacy %
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="ml-2 h-4 w-4" />
          ) : (
            <ArrowUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      );
    },
    cell: ({ row }) => {
      const { duplicacyPercentage } = row.original;
      return (
        <Badge
          variant="default"
          className="flex flex-col items-start px-2 rounded-full"
        >
          <span className="tabular-nums font-semibold">
            {duplicacyPercentage}%
          </span>
        </Badge>
      );
    },
    size: 160,
    maxSize: 180,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <ListingActionCell
        listing={row.original}
        refetchListings={refetchListings}
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 110,
    maxSize: 120,
  },
];
