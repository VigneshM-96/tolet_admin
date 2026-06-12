import type { IResponse } from "@/common/common.interface";
import type { BulkDeletePayload } from "@/common/contact.interface";
import type { BusinessFilterRow, SeoLandingConfig, XmlMetadataResponse } from "@/pages/Dashboard/Filtered-Listings/all-filters/filter-types";
import { api } from "@/redux/api/api";


export const xmlMetadataEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getXmlMetadata: builder.query<
      XmlMetadataResponse,
      { page?: number; search?: string; isActive?: boolean }
    >({
      query: ({ page = 1, search = "", isActive }) => ({
        url: "/xml-metadata",
        method: "GET",
        params: {
          page,
          search: search || undefined,
          isActive,
        },
      }),
      providesTags: ["XmlMetadata"],
    }),

    addXmlMetadata: builder.mutation<IResponse<BusinessFilterRow>, SeoLandingConfig>({
      query: (body) => ({
        url: "/xml-metadata/add",
        method: "POST",
        body,
      }),
      invalidatesTags: ["XmlMetadata"],
    }),

    updateXmlMetadata: builder.mutation<
      IResponse<BusinessFilterRow>,
      { id: string; data: SeoLandingConfig }
    >({
      query: ({ id, data }) => ({
        url: `/xml-metadata/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["XmlMetadata"],
    }),

    deleteXmlMetadata: builder.mutation<IResponse<null>, { id: string }>({
      query: ({ id }) => ({
        url: `/xml-metadata/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["XmlMetadata"],
    }),

    bulkDeleteXmlMetadata: builder.mutation<IResponse<null>, BulkDeletePayload>({
      query: (body) => ({
        url: "/xml-metadata/bulk",
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["XmlMetadata"],
    }),
  }),
});

export const {
  useGetXmlMetadataQuery,
  useAddXmlMetadataMutation,
  useUpdateXmlMetadataMutation,
  useDeleteXmlMetadataMutation,
  useBulkDeleteXmlMetadataMutation,
} = xmlMetadataEndpoints;