import type { IResponse } from "@/common/common.interface";
import type {
  GetAllListingsBody,
  GetAllListingsParams,
  ListingItem,
  ListingsResponse,
  ListingStatusUpdatePayload,
  ListingStatusUpdateResponse,
  SortField,
  SortOrder,
  Status,
} from "@/common/listing.interface";

import { api } from "@/redux/api/api";

export const listingEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllListings: builder.query<
      ListingsResponse,
      GetAllListingsParams & {
        body?: GetAllListingsBody;
        sort_by?: SortField;
        sort_order?: SortOrder;
      }
    >({
      query: ({ page = 1, body, sort_by, sort_order }) => ({
        url: `/listings/get/data`,
        method: "POST",
        params: {
          page,
          ...(sort_by && { sort_by }),
          ...(sort_order && { sort_order }),
        },
        body: {
          search_query: body?.search_query?.trim() || "",
          industry: body?.industry,
          user_type: body?.user_type,
          status: body?.status,
          listing_status: body?.listing_status,
          limit: body?.limit ?? 20,
        },
      }),
      providesTags: ["Listings"],
    }),

    getListingById: builder.query<IResponse<ListingItem>, { id: string }>({
      query: ({ id }) => ({
        url: `/listings/${id}`,
        method: "GET",
      }),
      providesTags: ["Listings"],
    }),

    updateListingStatus: builder.mutation<
      IResponse<ListingStatusUpdateResponse>,
      { id: string; body: ListingStatusUpdatePayload }
    >({
      query: ({ id, body }) => ({
        url: `/listings/update/status/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Listings"],
    }),

    deleteListingById: builder.mutation<
      IResponse<{ message: string }>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/listings/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Listings"],
    }),
    updateListingsStatusBulk: builder.mutation<
      IResponse<{ message: string }>,
      {
        ids: string[];
        status: Status;
        notice?: string;
        isAllSelected?: boolean;
        excludedIds?: string[];
      }
    >({
      query: ({ ids, status, notice, isAllSelected, excludedIds }) => ({
        url: `/listings/bulk/update/status`,
        method: "PUT",
        body: {
          ids,
          status,
          notice: notice || undefined,
          isAllSelected,
          excludedIds,
        },
      }),
      invalidatesTags: ["Listings"],
    }),
    deleteListingsBulk: builder.mutation<
      IResponse<{ message: string }>,
      { ids: string[]; isAllSelected?: boolean; excludedIds?: string[] }
    >({
      query: ({ ids, isAllSelected, excludedIds }) => ({
        url: `/listings/bulk`,
        method: "DELETE",
        body: {
          ids,
          isAllSelected,
          excludedIds,
        },
      }),
      invalidatesTags: ["Listings"],
    }),
  }),
});

export const {
  useGetAllListingsQuery,
  useGetListingByIdQuery,
  useUpdateListingStatusMutation,
  useDeleteListingByIdMutation,
  useUpdateListingsStatusBulkMutation,
  useDeleteListingsBulkMutation,
} = listingEndpoints;
