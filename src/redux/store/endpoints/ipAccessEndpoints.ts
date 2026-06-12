import type { IResponse } from "@/common/common.interface";
import type { UserAccessLog } from "@/common/user.interface";
import { api } from "@/redux/api/api";

export const IpAccessEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllVisitorsIP: builder.query<
      IResponse<UserAccessLog[]>,
      { page?: number; search?: string }
    >({
      query: ({ page = 1, search = "" } = {}) => ({
        url: "/ip-visitors",
        method: "GET",
        params: {
          page,
          search: search || undefined,
        },
      }),
      providesTags: ["Visitors"],
    }),

    deleteVisitorsIP: builder.mutation<
      IResponse<{ message: string }>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/ip-visitors/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Visitors"],
    }),
    deleteBulkVisitors: builder.mutation<
      IResponse<{ message: string }>,
      { ids: string[]; isAllSelected?: boolean; excludedIds?: string[] }
    >({
      query: ({ ids, isAllSelected, excludedIds }) => ({
        url: `/ip-visitors/bulk`,
        method: "DELETE",
        body: {
          ids,
          isAllSelected,
          excludedIds,
        },
      }),
      invalidatesTags: ["Visitors"],
    }),
  }),
});

export const {
  useGetAllVisitorsIPQuery,
  useDeleteVisitorsIPMutation,
  useDeleteBulkVisitorsMutation,
} = IpAccessEndpoints;
