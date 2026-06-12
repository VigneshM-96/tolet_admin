import type { IResponse } from "@/common/common.interface";
import type { BulkDeletePayload, LocationCreatePayload, LocationItem, LocationsResponse, LocationUpdatePayload } from "@/common/location.interface";
import { api } from "@/redux/api/api";

export const locationEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllLocations: builder.query<
      LocationsResponse,
      { page?: number; search_query?: string }
    >({
      query: ({ page = 1, search_query = "" }) => ({
        url: "/locations",
        method: "GET",
        params: { page, search_query: search_query || undefined },
      }),
      providesTags: ["Locations"],
    }),

    getLocationById: builder.query<IResponse<LocationItem>, { id: string }>({
      query: ({ id }) => ({
        url: `/locations/${id}`,
        method: "GET",
      }),
      providesTags: ["Locations"],
    }),

    createLocation: builder.mutation<
      IResponse<LocationItem>,
      LocationCreatePayload
    >({
      query: (body) => ({
        url: "/locations",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Locations"],
    }),

    updateLocation: builder.mutation<
      IResponse<LocationItem>,
      { id: string; data: LocationUpdatePayload }
    >({
      query: ({ id, data }) => ({
        url: `/locations/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Locations"],
    }),

    deleteLocationById: builder.mutation<
      IResponse<{ location_id: string }>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/locations/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Locations"],
    }),

    bulkDeleteLocations: builder.mutation<void, BulkDeletePayload>({
      query: (body) => ({
        url: "/locations/bulk-delete",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Locations"],
    }),
  }),
});

export const {
  useGetAllLocationsQuery,
  useGetLocationByIdQuery,
  useCreateLocationMutation,
  useUpdateLocationMutation,
  useDeleteLocationByIdMutation,
  useBulkDeleteLocationsMutation,
} = locationEndpoints;