import type { User } from "@/common/user.interface";
import type { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import ActionCell from "./action-cell";

const safeInitial = (s?: string) =>
  s?.trim()?.[0] ? s.trim()[0].toUpperCase() : "N";

const prettifyUserType = (type?: string) =>
  (type ?? "N/A").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const getColumns = (
  refetchUsers: () => void,
  onSelectAll?: () => void,
  onClearSelection?: () => void,
): ColumnDef<User>[] => [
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
    accessorKey: "first_name",
    header: "Name",
    cell: ({ row }) => {
      const user = row.original;
      const first = user.first_name?.trim() ?? "";
      const last = user.last_name?.trim() ?? "";
      const fullName = `${first} ${last}`.trim() || "N/A";

      return (
        <div className="flex items-center gap-3 min-w-[260px]">
          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium text-sm">
            {safeInitial(first)}
            {safeInitial(last)}
          </div>
          <div className="leading-tight">
            <p className="font-medium">{fullName}</p>
            <p className="text-xs text-muted-foreground truncate max-w-[220px]">
              {user.id}
            </p>
          </div>
        </div>
      );
    },
  },

  {
    accessorKey: "user_type",
    header: "User Type",
    cell: ({ row }) => <span>{prettifyUserType(row.original.user_type)}</span>,
  },

  { accessorKey: "email", header: "Email" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status || "new";
      const statusConfig = {
        new: { label: "New", className: "bg-blue-100 text-blue-800" },
        active: { label: "Active", className: "bg-green-100 text-green-800" },
        dormant: {
          label: "Dormant",
          className: "bg-yellow-100 text-yellow-800",
        },
        inactive: { label: "Inactive", className: "bg-red-100 text-red-800" },
      };
      const config =
        statusConfig[status as keyof typeof statusConfig] || statusConfig.new;
      return (
        <span
          className={[
            "inline-flex px-2 py-1 text-xs font-medium rounded-full",
            config.className,
          ].join(" ")}
        >
          {config.label}
        </span>
      );
    },
  },
  {
    accessorKey: "listings_count",
    header: "Listings",
    cell: ({ row }) => row.original.listings_count ?? 0,
  },

  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      const raw = row.original.created_at;
      const date = raw ? new Date(raw) : null;
      if (!date || Number.isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },
  },
  {
    accessorKey: "updated_at",
    header: "Last Login",
    cell: ({ row }) => {
      const raw = row.original.updated_at;
      const date = raw ? new Date(raw) : null;
      if (!date || Number.isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },
  },

  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <ActionCell user={row.original} refetchUsers={refetchUsers} />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 110,
    maxSize: 120,
  },
];
