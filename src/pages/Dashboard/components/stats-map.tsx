import type { DashboardStats, ListingStats } from "@/common/dashboard.interface";
import { Home, MessageCircle, Phone, Users } from "lucide-react";

type StatConfig = {
   title: string;
   key: keyof DashboardStats;
   icon: React.ReactNode;
};

export const DASHBOARD_STATS: readonly StatConfig[] = [
   {
      title: "Business Brokers",
      key: "totalBrokers",
      icon: <Users size={20} />,
   },
   {
      title: "Private Users",
      key: "totalPrivateUsers",
      icon: <Users size={20} />,
   },
   {
      title: "Total Listings",
      key: "totalListings",
      icon: <Home size={20} />,
   },
   {
      title: "Enquiries",
      key: "totalEnquiries",
      icon: <MessageCircle size={20} />,
   },
   {
      title: "Contacts",
      key: "totalContacts",
      icon: <Phone size={20} />,
   },
] as const;


export const COLORS = {
   approved: '#3B82F6',
   pending: '#F59E0B',
   rejected: '#EF4444',
   suspended: '#6B7280',
   featured: '#10B981',
   // sold: '#8B5CF6',
};

export const buildPieData = (stats: ListingStats) => [
   { name: 'Approved', value: stats.totalApproved, fill: COLORS.approved },
   { name: 'Pending', value: stats.totalPending, fill: COLORS.pending },
   { name: 'Rejected', value: stats.totalRejected, fill: COLORS.rejected },
   { name: 'Suspended', value: stats.totalSuspended, fill: COLORS.suspended },
   { name: 'Featured', value: stats.totalFeatured, fill: COLORS.featured },
   // { name: 'Sold', value: stats.totalSold, fill: COLORS.sold },
];