import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { ILoginData, IResponse } from "@/common/common.interface";
import { normalizeAdmin } from "@/utils/normalizeAdmin";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { clearUser } from "./authSlice";

const baseUrl = import.meta.env.VITE_PUBLIC_ADMIN_API_KEY;

const prepareHeaders = (headers: Headers) => {
  const token = localStorage.getItem("token");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return headers;
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders,
});

const baseQueryWithLogout: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra,
) => {
  const result = await rawBaseQuery(args, api, extra);

  if (result.error?.status === 401) {
    api.dispatch(clearUser());
  }

  return result;
};

type AdminLoginResponse = {
  success: boolean;
  message: string;
  token: string;
  data: Record<string, unknown>;
};

type AdminProfileResponse = {
  success: boolean;
  message: string;
  token: string | null;
  data: Record<string, unknown>;
};

export type PropertyStatus = "pending" | "approved" | "rejected" | "hold";

export interface Property {
  _id: string;
  status: PropertyStatus;
  propertyType?: string | null;
  city?: string | null;
  locality?: string | null;
  state?: string | null;
  title: string;
  price?: number | null;
  apartmentType?: string | null;
  bedRoomCount?: number | null;
  createdAt?: string | null;
  owner?: {
    _id: string;
    name?: string | null;
    phone?: string | null;
    role?: string | null;
  } | null;
}

export interface PropertyListParams {
  status?: PropertyStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UpdatePropertyStatusPayload {
  status: PropertyStatus;
  comments?: string;
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithLogout,
  tagTypes: [
    "Accounts",
    "Dashboard",
    "Site",
    "Users",
    "Platform",
    "Settings",
    "Industry",
    "XmlMetadata",
    "Contact Us",
    "Blogs",
    "Listings",
    "Inquiries",
    "Visitors",
    "Locations",
    "Unsubscribers",
    "Properties",
  ],
  endpoints: (builder) => ({
    checkTokenExpiry: builder.query<IResponse<ILoginData>, void>({
      query: () => ({ url: "/admin/auth/profile" }),
      transformResponse: (response: AdminProfileResponse): IResponse<ILoginData> => ({
        success: response.success,
        message: response.message,
        data: {
          message: response.message,
          token: response.token || localStorage.getItem("token") || "",
          admin: normalizeAdmin(response.data),
        },
      }),
    }),

    getProperties: builder.query<Property[], PropertyListParams>({
      query: ({ status, search, page = 1, limit = 20 } = {}) => {
        const queryParams = new URLSearchParams();
        if (status) queryParams.set("status", status);
        if (search) queryParams.set("search", search);
        queryParams.set("page", String(page));
        queryParams.set("limit", String(limit));
        const qs = queryParams.toString();
        return `/admin/property${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (response: { success: boolean; data: Property[] }) => response.data,
      providesTags: ["Properties"],
    }),

    getPropertyById: builder.query<Property, string>({
      query: (id) => `/admin/property/${id}`,
      transformResponse: (response: { success: boolean; data: Property }) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Properties", id }],
    }),

    updatePropertyStatus: builder.mutation<Property, { id: string } & UpdatePropertyStatusPayload>({
      query: ({ id, status, comments }) => ({
        url: `/admin/property/${id}`,
        method: "PUT",
        body: { status, comments },
      }),
      transformResponse: (response: { success: boolean; data: Property }) => response.data,
      invalidatesTags: ["Properties"],
    }),

    deleteProperty: builder.mutation<{ deleted: boolean; id: string }, string>({
      query: (id) => ({
        url: `/admin/property/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { success: boolean; data: { deleted: boolean; id: string } }) =>
        response.data,
      invalidatesTags: ["Properties"],
    }),

    bulkDeleteProperties: builder.mutation<
      { requestedCount: number; deletedCount: number; ids: string[] },
      { ids: string[] }
    >({
      query: ({ ids }) => ({
        url: "/admin/property/bulk",
        method: "DELETE",
        body: { ids },
      }),
      transformResponse: (
        response: {
          success: boolean;
          data: { requestedCount: number; deletedCount: number; ids: string[] };
        },
      ) => response.data,
      invalidatesTags: ["Properties"],
    }),
  }),
});

export const {
  useCheckTokenExpiryQuery,
  useGetPropertiesQuery,
  useGetPropertyByIdQuery,
  useUpdatePropertyStatusMutation,
  useDeletePropertyMutation,
  useBulkDeletePropertiesMutation,
} = api;

export type { AdminLoginResponse };
