import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";
import type { BusinessFilterRow, SeoLandingConfig } from "./filter-types";

type GetColumnsProps = {
  onUpdate: (id: string, data: SeoLandingConfig) => void | Promise<void>;
  onDelete: (id: string) => void | Promise<void>;
};

export const getColumns = ({
  onUpdate,
  onDelete,
}: GetColumnsProps): ColumnDef<BusinessFilterRow>[] => [
    {
      accessorKey: "category",
      header: "CATEGORY",
      cell: ({ row }) => <span className="font-medium">{row.original.category}</span>,
    },
    {
      accessorKey: "location",
      header: "LOCATION",
      cell: ({ row }) => row.original.location || "-",
    },
    {
      accessorKey: "subLocation",
      header: "SUB LOCATION",
      cell: ({ row }) => row.original.subLocation || "-",
    },
    {
      accessorKey: "heading",
      header: "HEADING",
      cell: ({ row }) => <span className="line-clamp-1">{row.original.heading}</span>,
    },
    {
      id: "business_type",
      header: "BUSINESS TYPE",
      cell: ({ row }) => row.original.initialFilters.business_type?.[0] || "-",
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <ActionCell
          filter={row.original}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ),
    },
  ];