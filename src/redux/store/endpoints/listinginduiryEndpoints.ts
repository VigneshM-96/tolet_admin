import type { IResponse } from "@/common/common.interface";
import type { BulkDeletePayload } from "@/common/contact.interface";
import type { InquiriesResponse, InquiryItem } from "@/common/inquiry.interface";
import { api } from "@/redux/api/api";

export const inquiryEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllInquiries: builder.query<
      InquiriesResponse,
      { page?: number; search_query?: string }
    >({
      query: ({ page = 1, search_query = "" }) => ({
        url: `/inquiries`,
        method: "GET",
        params: { page, search_query: search_query || undefined },
      }),
      providesTags: ["Inquiries"],
    }),

    getInquiryById: builder.query<IResponse<InquiryItem>, { id: string }>({
      query: ({ id }) => ({
        url: `/inquiries/${id}`,
        method: "GET",
      }),
      providesTags: ["Inquiries"],
    }),

    deleteInquiryById: builder.mutation<
      IResponse<{ inquiry_id: string }>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/inquiries/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Inquiries"],
    }),
    bulkDeleteInquiries: builder.mutation<
      void,
      BulkDeletePayload
    >({
      query: (body) => ({
        url: "/inquiries/bulk",
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["Inquiries"],
    }),
  }),
});

export const {
  useGetAllInquiriesQuery,
  useGetInquiryByIdQuery,
  useDeleteInquiryByIdMutation,
  useBulkDeleteInquiriesMutation,
} = inquiryEndpoints;