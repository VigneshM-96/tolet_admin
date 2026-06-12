import type { ContactUsItem } from "@/common/contact.interface";
import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";

export const getColumns = (
  refetchContacts: () => void
): ColumnDef<ContactUsItem>[] => [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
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
      size: 40,
      maxSize: 40,
    },
    { accessorKey: "first_name", header: "Name", cell: ({ row }) => `${row.original.first_name} ${row.original.last_name}` },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "subject", header: "Subject" },
    {
      accessorKey: "is_replied",
      header: "Replied",
      cell: ({ row }) => (row.original.is_replied ? "Yes" : "No"),
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString(),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <ActionCell contact={row.original} refetchContacts={refetchContacts} />
      ),
    },
  ];
