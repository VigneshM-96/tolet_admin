import type { UserAccessLog } from "@/common/user.interface";
import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";

const formatDate = (value?: string) => {
  if (!value) return "-";
  const d = new Date(value);
  return isNaN(d.getTime()) ? value : d.toLocaleString();
};

export const getColumns = (
  refetchLogs: () => void,
  onSelectAll?: () => void,
  onClearSelection?: () => void,
): ColumnDef<UserAccessLog>[] => [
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
    accessorKey: "ip",
    header: "IP",
    cell: ({ row }) => (
      <div className="min-w-[160px] font-mono">
        {row.getValue("ip") as string}
      </div>
    ),
  },

  {
    accessorKey: "country",
    header: "Country",
    cell: ({ row }) => (
      <div className="min-w-[140px]">
        {(row.getValue("country") as string) || "—"}
      </div>
    ),
  },

  {
    accessorKey: "address",
    header: "Address",
    cell: ({ row }) => (
      <div className="min-w-[260px] max-w-[320px]">
        <div className="line-clamp-2 text-ellipsis">
          {(row.getValue("address") as string) || "—"}
        </div>
      </div>
    ),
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
    accessorKey: "updated_at",
    header: "Last Visited",
    cell: ({ row }) => (
      <div className="text-sm text-muted-foreground whitespace-nowrap">
        {formatDate(row.getValue("updated_at") as string)}
      </div>
    ),
  },

  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <ActionCell log={row.original} refetchLogs={refetchLogs} />
    ),
    enableSorting: false,
    enableHiding: false,
  },
];
