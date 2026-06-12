import type { IResponse } from "@/common/common.interface";
import type { BulkDeletePayload, ContactUsItem, ContactUsListResponse, UpdateContactUsPayload, UpdateContactUsResponse } from "@/common/contact.interface";
import { api } from "@/redux/api/api";

export const ContactsEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminContactUs: builder.query<
      ContactUsListResponse,
      { search?: string; page?: number; limit?: number }
    >({
      query: ({ search, page = 1, limit = 20 } = {}) => ({
        url: "/contact-us",
        method: "GET",
        params: {
          ...(search ? { search } : {}),
          page,
          limit,
        },
      }),
      providesTags: ["Contact Us"],
    }),
    getAdminContactUsById: builder.query<IResponse<ContactUsItem>, { id: string }>({
      query: ({ id }) => ({
        url: `/contact-us/${id}`,
        method: "GET",
      }),
      providesTags: ["Contact Us"],
    }),
    updateAdminContactUs: builder.mutation<
      UpdateContactUsResponse,
      { id: string; body: UpdateContactUsPayload }
    >({
      query: ({ id, body }) => ({
        url: `/contact-us/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Contact Us"],
    }),
    deleteAdminContactUs: builder.mutation<
      IResponse<null>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/contact-us/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Contact Us"],
    }),
    bulkDeleteAdminContactUs: builder.mutation<
      void,
      BulkDeletePayload
    >({
      query: (body) => ({
        url: "/contact-us/bulk",
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["Contact Us"],
    }),
  }),

});

export const { useGetAdminContactUsQuery, useGetAdminContactUsByIdQuery, useUpdateAdminContactUsMutation, useDeleteAdminContactUsMutation, useBulkDeleteAdminContactUsMutation } = ContactsEndpoints;
