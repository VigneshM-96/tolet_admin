export type DashboardStats = {
  totalBrokers: number;
  totalPrivateUsers: number;
  totalListings: number;
  totalEnquiries: number;
  totalContacts: number;
};

export type ListingStats = {
  totalPending: number;
  totalSuspended: number;
  totalRejected: number;
  totalApproved: number;
  totalFeatured: number;
  // totalSold: number;
};

export type DashboardAnalyticsDay =
  | "Sat"
  | "Sun"
  | "Mon"
  | "Tue"
  | "Wed"
  | "Thu"
  | "Fri";

export type DashboardAnalyticsPeriod = DashboardAnalyticsDay | string;

export interface DashboardAnalyticsItem {
  period: DashboardAnalyticsPeriod;
  listings: number;
  enquiries: number;
}

export type DashboardAnalyticsFilter =
  | "last_week"
  | "last_3_months"
  | "last_6_months"
  | "last_year"
  | "2026"
  | "all_time";

export type DashboardAnalyticsResponse = DashboardAnalyticsItem[];
