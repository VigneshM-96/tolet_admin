import type { IResponse, PaginationMeta } from "./common.interface";
import type { Status } from "./listing.interface";

export type InquiryStatus = Status;

export type InquiryListingLite = {
  id: string;
  business_title: string;
  contact_email: string;
  user_id: string;
};

export type InquiryPhotoUrlItem = {
  url: string;
  orderNo: number;
};

export type InquirySender = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  user_type: string;
  phone: string;
  is_active: true | false;
  created_at: string;
  updated_at: string;

  avatar_url: string | null;
  address: string | null;
  summary: string | null;
  specialties: string | null;
  locations_serviced: string | null;
  vid_link: string | null;
  website: string | null;
  business_name: string | null;
  testimonials: string | null;

  password_hash?: string;
};

export type InquiryListingDetails = {
  id: string;
  status: string;
  listing_status: string;
  business_title: string;
  business_description: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  location: string;

  revenue: string;
  profit: number | null;
  ebitda: number;
  rent: number;
  staff: number;
  est_year: number;

  views: number;
  clicks: number;
  total_search: number;
  enquiries: number;

  listing_price: number;
  isPriceVisible: boolean;
  is_display_contact_info: boolean;

  sale_amount: number | null;
  key_highlights: string | null;
  notice: string | null;
  dlt_reason: string | null;

  business_name: string;
  business_type: string;
  management_type: string;

  lawyer_name: string | null;
  lawyer_email: string | null;
  lawyer_business: string | null;

  accountant_name: string | null;
  accountant_email: string | null;
  accountant_business: string | null;

  mortgage_broker_name: string | null;
  mortgage_broker_email: string | null;
  mortgage_broker_business: string | null;

  contact_agents: unknown[];
  industry: string[];
  sub_industries: string[];

  photo_url: InquiryPhotoUrlItem[];

  user_id: string;
  created_at: string;
  updated_at: string;
};

export type InquiryItem = {
  id: string;
  sender_id: string;
  listing_id: string;
  seller_email: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;

  message: string;
  status: InquiryStatus;

  created_at: string;
  updated_at: string;

  listing?: InquiryListingLite;
  sender?: InquirySender;
};

export type InquiriesResponse = IResponse<InquiryItem[]> & {
  pagination: PaginationMeta;
};

export interface DashboardInquiryItem {
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  listing_title: string;
  created_at: string;
  id?: string;
}

export interface ContactListingStatsResponse {
  totalContacts: number;
  unreadMsg: number;
  todayBrokersListing: number;
  todayPrivateSellerListing: number;
  totalBrokersListing: number;
  totalPrivateSellerListing: number;
}
