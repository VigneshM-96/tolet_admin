import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";
import type { UnsubscriberItem } from "@/common/unsubscribers.interface";

export const getColumns = (
  refetchUnsubscribers: () => void,
  onSelectAll?: () => void,
  onClearSelection?: () => void,
): ColumnDef<UnsubscriberItem>[] => [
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
    id: "email",
    header: "Email",
    cell: ({ row }) => {
      const { email } = row.original;
      return (
        <div className="min-w-[220px]">
          <div className="font-medium leading-5">{email || "—"}</div>
        </div>
      );
    },
  },

  {
    id: "name",
    header: "Name",
    cell: ({ row }) => {
      const { name } = row.original;
      return (
        <div className="min-w-[220px]">
          <div className="font-medium leading-5">{name || "—"}</div>
        </div>
      );
    },
  },
  {
    id: "reason",
    header: "Reason",
    cell: ({ row }) => {
      const { reason } = row.original;
      return (
        <div className="min-w-[220px]">
          <div className="font-medium leading-5">{reason || "—"}</div>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const { status } = row.original;
      return (
        <div className="min-w-[220px]">
          <div className="font-medium leading-5">{status || "—"}</div>
        </div>
      );
    },
  },

  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <ActionCell
        unsubscriber={row.original}
        refetchUnsubscribers={refetchUnsubscribers}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
];
