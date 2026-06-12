import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import type { BusinessInquiry } from "@/common/business.inquiry.interface";
import ActionCell from "./action-cell";

type NameLike =
  | { first_name?: string; last_name?: string; email?: string }
  | undefined;

const dash = (v?: string | null) => (v?.trim() ? v.trim() : "—");
const fullName = (u: NameLike) =>
  dash(`${u?.first_name ?? ""} ${u?.last_name ?? ""}`.trim());
const fmtDate = (v?: string) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleString();
};

const personCell = (u: NameLike) => (
  <div className="min-w-[190px] max-w-[220px]">
    <div className="truncate text-sm font-medium leading-5">{fullName(u)}</div>
    <div className="truncate text-xs text-muted-foreground leading-4">
      {dash(u?.email)}
    </div>
  </div>
);

export const getColumns = (
  refetchInquiries: () => void,
  onSelectAll?: () => void,
  onClearSelection?: () => void,
): ColumnDef<BusinessInquiry>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(v) => {
            if (v) {
              onSelectAll?.();
            } else {
              onClearSelection?.();
            }
          }}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
    maxSize: 40,
  },

  {
    id: "sender",
    header: "Sender",
    cell: ({ row }) => personCell(row.original.sender),
  },
  {
    id: "receiver",
    header: "Receiver",
    cell: ({ row }) => personCell(row.original.receiver),
  },

  {
    id: "inquiry",
    header: "Inquiry",
    cell: ({ row }) => {
      const { name, email, mobile, preferred_location, message } = row.original;

      return (
        <div className="min-w-[260px] max-w-[420px]">
          <div className="flex items-center gap-2">
            <div className="truncate text-sm font-medium">{dash(name)}</div>

            {preferred_location?.trim() ? (
              <span className="shrink-0 rounded border bg-muted/20 px-1.5 py-0.5 text-[10px] leading-3 text-muted-foreground">
                {preferred_location}
              </span>
            ) : null}
          </div>

          <div className="mt-0.5 truncate text-xs text-muted-foreground">
            {dash(email)}
            {mobile?.trim() ? (
              <>
                <span className="mx-2 text-muted-foreground/60">•</span>
                <span className="whitespace-nowrap">{mobile}</span>
              </>
            ) : null}
          </div>

          {message?.trim() ? (
            <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
              {message}
            </div>
          ) : null}
        </div>
      );
    },
  },

  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => (
      <div className="whitespace-nowrap text-sm text-muted-foreground tabular-nums">
        {fmtDate(row.getValue("created_at") as string)}
      </div>
    ),
  },

  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <ActionCell inquiry={row.original} refetchInquiries={refetchInquiries} />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 56,
    maxSize: 56,
  },
];
