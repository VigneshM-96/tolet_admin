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
  ],
  endpoints: (builder) => ({
    checkTokenExpiry: builder.query<IResponse<ILoginData>, void>({
      query: () => ({ url: "/profile" }),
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
  }),
});

export const { useCheckTokenExpiryQuery } = api;

export type { AdminLoginResponse };
