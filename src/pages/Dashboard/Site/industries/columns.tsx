import type { IndustryResponse } from "@/common/industry.interface";
import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";
import SubIndustriesCell from "./sub-industries-cell";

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
    id: "sub_industries_manage",
    header: "Sub-Industries",
    cell: ({ row }) => <SubIndustriesCell industry={row.original} refetchIndustries={refetchIndustries} />,
  },
  {
    accessorKey: "totalAssignedListings",
    header: "Total Assigned Listings",
    cell: ({ row }) => <span className="font-medium">{row.original.totalAssignedListings}</span>,
  },
  {
    accessorKey: "updated_at",
    header: "Updated At",
    cell: ({ row }) => new Date(row.original.updated_at).toLocaleDateString(),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <ActionCell industry={row.original} refetchIndustries={refetchIndustries} />,
  },
];
