import type { IndustryResponse } from "@/common/industry.interface";
import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";

export const getColumns = (refetchIndustries: () => void): ColumnDef<IndustryResponse>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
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
  },
  {
    accessorKey: "industry_name",
    header: "Industry Name",
  },
  {
    id: "sub_industries_count",
    header: "Sub-Industries",
    cell: ({ row }) => {
      const count = row.original.sub_industries.length;
      return <span className="font-medium">{count}</span>;
    },
  },
  {
    id: "sub_industries_list",
    header: "Sub-Industries List",
    cell: ({ row }) => {
      const subs = row.original.sub_industries;
      if (subs.length === 0) return <span className="text-muted-foreground">None</span>;

      return (
        <div className="max-w-xs">
          <ul className="list-disc list-inside text-sm text-muted-foreground">
            {subs.map((sub) => (
              <li key={sub.id}>{sub.title}</li>
            ))}
          </ul>
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      return new Date(row.original.created_at).toLocaleDateString();
    },
  },
  {
    accessorKey: "updated_at",
    header: "Updated At",
    cell: ({ row }) => {
      return new Date(row.original.updated_at).toLocaleDateString();
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <ActionCell
        industry={row.original}
        refetchIndustries={refetchIndustries}
      />
    ),
  },
];