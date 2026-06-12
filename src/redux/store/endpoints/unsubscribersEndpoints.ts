import type { IResponse } from "@/common/common.interface";
import type { BulkDeletePayload } from "@/common/contact.interface";
import type {
  UnsubscriberItem,
  UnsubscribersResponse,
} from "@/common/unsubscribers.interface";

import { api } from "@/redux/api/api";

export const unsubscriberEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllUnsubscribers: builder.query<
      UnsubscribersResponse,
      { page?: number; search_query?: string }
    >({
      query: ({ page = 1, search_query = "" }) => ({
        url: `/unsubscriber`,
        method: "GET",
        params: { page, search_query: search_query || undefined },
      }),
      providesTags: ["Unsubscribers"],
    }),

    getUnsubscriberById: builder.query<
      IResponse<UnsubscriberItem>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/unsubscriber/${id}`,
        method: "GET",
      }),
      providesTags: ["Unsubscribers"],
    }),

    deleteUnsubscriberById: builder.mutation<
      IResponse<{ unsubscriber_id: string }>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/unsubscriber/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Unsubscribers"],
    }),
    bulkDeleteUnsubscribers: builder.mutation<void, BulkDeletePayload>({
      query: (body) => ({
        url: "/unsubscriber/bulk",
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["Unsubscribers"],
    }),
  }),
});

export const {
  useGetAllUnsubscribersQuery,
  useGetUnsubscriberByIdQuery,
  useDeleteUnsubscriberByIdMutation,
  useBulkDeleteUnsubscribersMutation,
} = unsubscriberEndpoints;
