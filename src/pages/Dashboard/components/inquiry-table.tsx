import type { DashboardInquiryItem } from "@/common/inquiry.interface";
import { DataTable } from "@/components/data-table";
import { useGetRecentEnquiriesQuery } from "@/redux/store/endpoints/dashboardEndpoints";
import { useMemo, useState } from "react";
import { getColumns } from "./inquiry-column";

const ITEMS_PER_PAGE = 4;

const InquiriesTable = () => {
   const [page, setPage] = useState(1);

   const { data, isLoading, isFetching, isError } = useGetRecentEnquiriesQuery();

   const inquiries = useMemo<DashboardInquiryItem[]>(() => {
      if (!data?.data) return [];
      return data.data.map((item, idx) => ({ id: item.id ?? idx.toString(), ...item }));
   }, [data]);

   const pagination = useMemo(() => {
      const total = inquiries.length;
      const pages = Math.ceil(total / ITEMS_PER_PAGE);

      return {
         total,
         page,
         pages,
         limit: ITEMS_PER_PAGE,
         has_next: page < pages,
         has_prev: page > 1,
      };
   }, [inquiries.length, page]);

   return (
      <div className="space-y-4">
         <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-primary-200">Recent Enquiries</h2>
         </div>

         {!isLoading && !isError && inquiries.length > 0 ? (
            <DataTable
               columns={getColumns()}
               data={inquiries.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)}
               pagination={pagination}
               page={page}
               onPageChange={setPage}
               isFetching={isFetching}
            />
         ) : (
            <div className="text-center py-10 text-muted-foreground">
               {isLoading ? "Loading..." : "No recent enquiries found."}
            </div>
         )}
      </div>
   );
};

export default InquiriesTable;
