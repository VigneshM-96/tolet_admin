import type { IResponse } from "@/common/common.interface";
import type { DashboardAnalyticsFilter, DashboardAnalyticsResponse, DashboardStats, ListingStats } from "@/common/dashboard.interface";
import type { ContactListingStatsResponse, DashboardInquiryItem } from "@/common/inquiry.interface";

import { api } from "@/redux/api/api";

export const dashboardEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllDashboardSummary: builder.query<IResponse<DashboardStats>, void>({
      query: () => ({
        url: `/dashboard/summary`,
        method: "GET",
      }),
      providesTags: ["Dashboard"],
    }),
    getListingPieChartStats: builder.query<IResponse<ListingStats>, void>({
      query: () => ({
        url: `/dashboard/listing-status`,
        method: "GET",
      }),
      providesTags: ["Dashboard"],
    }),
    
    getDashboardAnalyticsInfo: builder.query<
      IResponse<DashboardAnalyticsResponse>,
      { filter_type?: DashboardAnalyticsFilter }
    >({
      query: ({ filter_type = "last_week" } = {}) => ({
        url: `/dashboard/analytics`,
        method: "GET",
        params: { filter_type },
      }),
      providesTags: ["Dashboard"],
    }),

    getRecentEnquiries: builder.query<IResponse<DashboardInquiryItem[]>, void>({
      query: () => ({
        url: `/dashboard/recent-enquiries`,
        method: "GET",
      }),
      providesTags: ["Dashboard"],
    }),
    getContactListingStats: builder.query<IResponse<ContactListingStatsResponse>, void>({
      query: () => ({
        url: `/dashboard/contacts-listings-stats`,
        method: "GET",
      }),
      providesTags: ["Dashboard"],
    }),

  }),
});

export const {
  useGetAllDashboardSummaryQuery,
  useGetDashboardAnalyticsInfoQuery,
  useGetListingPieChartStatsQuery,
  useGetRecentEnquiriesQuery,
  useGetContactListingStatsQuery,
} = dashboardEndpoints;