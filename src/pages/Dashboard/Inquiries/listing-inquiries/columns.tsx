import type { InquiryItem } from "@/common/inquiry.interface";
import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";

const formatDate = (value?: string) => {
  if (!value) return "-";
  const d = new Date(value);
  return isNaN(d.getTime()) ? value : d.toLocaleString();
};

export const getColumns = (
  refetchInquiries: () => void,
  onSelectAll?: () => void,
  onClearSelection?: () => void,
): ColumnDef<InquiryItem>[] => [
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
    id: "contact",
    header: "Contact",
    cell: ({ row }) => {
      const { contact_name, contact_email, contact_phone } = row.original;
      return (
        <div className="min-w-[220px]">
          <div className="font-medium leading-5">{contact_name || "—"}</div>
          <div className="text-xs text-muted-foreground leading-4">
            <span className="truncate">{contact_email || "—"}</span>
            {contact_phone && <span className="mx-2">•</span>}
            {contact_phone && <span>{contact_phone}</span>}
          </div>
        </div>
      );
    },
  },
  {
    id: "listing",
    header: "Listingss",
    cell: ({ row }) => {
      const inquiry = row.original;
      const title = inquiry.listing?.business_title;
      return (
        <div className="min-w-[260px] max-w-[250px]">
          <div className="line-clamp-1 font-medium text-ellipsis">
            {title || inquiry.listing_id}
          </div>
          <div className="text-xs text-muted-foreground">
            Seller: <span className="font-mono">{inquiry.seller_email}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => (
      <div className="text-sm text-muted-foreground whitespace-nowrap">
        {formatDate(row.getValue("created_at") as string)}
      </div>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <ActionCell inquiry={row.original} refetchInquiries={refetchInquiries} />
    ),
    enableSorting: false,
    enableHiding: false,
  },
];
