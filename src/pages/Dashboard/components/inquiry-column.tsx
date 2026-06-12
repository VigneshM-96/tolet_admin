import type { DashboardInquiryItem } from "@/common/inquiry.interface";
import type { ColumnDef } from "@tanstack/react-table";

const formatDate = (value?: string) => {
   if (!value) return "-";
   const d = new Date(value);
   return isNaN(d.getTime()) ? value : d.toLocaleString();
};

export const getColumns = (): ColumnDef<DashboardInquiryItem>[] => [
   {
      id: "contact",
      header: "Contact",
      cell: ({ row }) => {
         const { contact_name, contact_email } = row.original;

         return (
            <div className="min-w-[220px]">
               <div className="font-medium leading-5">{contact_name || "—"}</div>
               <div className="text-xs text-muted-foreground leading-4 truncate">
                  {contact_email || "—"}
               </div>
            </div>
         );
      },
   },
   {
      id: "listing",
      header: "Listing",
      cell: ({ row }) => {
         const { listing_title } = row.original;

         return (
            <div className="min-w-[260px] max-w-[250px]">
               <div className="line-clamp-1 font-medium text-ellipsis">{listing_title}</div>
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
];
