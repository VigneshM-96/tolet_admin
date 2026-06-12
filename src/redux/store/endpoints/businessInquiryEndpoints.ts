import type { GetAllBusinessInquiriesResponse } from "@/common/business.inquiry.interface";
import type { IResponse } from "@/common/common.interface";
import type { BulkDeletePayload } from "@/common/contact.interface";
import type { InquiryItem } from "@/common/inquiry.interface";
import { api } from "@/redux/api/api";

export const businessInquiryEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllBusinessInquiries: builder.query<
      GetAllBusinessInquiriesResponse,
      { page?: number; search_query?: string }
    >({
      query: ({ page = 1, search_query = "" }) => ({
        url: `/business-inquiries`,
        method: "GET",
        params: {
          page,
          search_query: search_query.trim() ? search_query.trim() : undefined,
        },
      }),
      providesTags: ["Inquiries"],
    }),


    getBusinessInquiryById: builder.query<IResponse<InquiryItem>, { id: string }>({
      query: ({ id }) => ({
        url: `/business-inquiries/${id}`,
        method: "GET",
      }),
      providesTags: ["Inquiries"],
    }),

    deleteBusinessInquiryById: builder.mutation<
      IResponse<{ inquiry_id: string }>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/business-inquiries/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Inquiries"],
    }),
    bulkDeleteBusinessInquiries: builder.mutation<
      void,
      BulkDeletePayload
    >({
      query: (body) => ({
        url: "/business-inquiries/bulk/delete",
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["Inquiries"],
    }),
  }),
});

export const {
  useGetAllBusinessInquiriesQuery,
  useGetBusinessInquiryByIdQuery,
  useDeleteBusinessInquiryByIdMutation,
  useBulkDeleteBusinessInquiriesMutation
} = businessInquiryEndpoints;