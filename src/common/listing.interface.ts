import type { Role } from "./admin.interface";
import type { IResponse, PaginationMeta } from "./common.interface";

export type UUID = string;

export interface IndustryData {
  id: UUID;
  industry_name: string;
}

export interface SubIndustryData {
  id: UUID;
  title: string;
}

export type Status =
  | "pending"
  | "suspended"
  | "rejected"
  | "approved"
  | "featured"
  | "all";
export type StatusAction =
  | "pending"
  | "suspended"
  | "rejected"
  | "approved"
  | "featured";
export type ListingStatus = "active" | "inactive";

export type BusinessType =
  | "Business"
  | "Business Sale"
  | "Franchise Resale"
  | "Franchise Greenfield / New"
  | "Resale Franchise";

export type ManagementType =
  | "Fully Managed"
  | "Owner Operated"
  | "Semi-Managed";

export type FinancialPeriod =
  | "Daily"
  | "Weekly"
  | "Monthly"
  | "Quarterly"
  | "Annually"
  | (string & {});

export type EditLogEntry = {
  timestamp: string;
  field_details: string;
  changed_fields: string[];
};
export interface ListingItem {
  id: UUID;
  user_id: UUID;
  user_email: string;
  business_title: string;
  business_description: string;
  duplicacyPercentage?: number;
  industry: UUID[];
  sub_industries: UUID[];
  revenue: string;
  revenuePeriod?: FinancialPeriod | null;
  listing_price: string;
  business_type: BusinessType;
  location: string;
  management_type: ManagementType;
  status: Status;
  listing_status: ListingStatus;
  total_search: number;
  views: number;
  enquiries: number;
  clicks: number;
  ebitda: string;
  ebitdaPeriod?: FinancialPeriod | null;
  editLog: EditLogEntry[];
  first_industry: string;
  first_sub_industry: string;
  industries_data: IndustryData[];
  sub_industries_data: SubIndustryData[];

  staff?: number | null;
  photo_url?: {
    url: string;
    orderNo: number;
  }[];

  mortgage_broker_email?: string | null;
  key_highlights?: string | null;
  contact_name?: string;
  lawyer_business?: string | null;
  rent?: number | null;
  contact_phone?: string;
  sale_amount?: number | null;
  lawyer_name?: string | null;
  contact_email?: string;
  dlt_reason?: string | null;
  lawyer_email?: string | null;
  business_name?: string;
  contact_agents?: unknown[];
  notice?: string | null;
  accountant_business?: string | null;
  is_display_contact_info?: boolean;
  accountant_name?: string | null;
  est_year?: number | null;
  stock_value?: number | null;
  mortgage_broker_business?: string | null;
  accountant_email?: string | null;
  profit?: number | null;
  isPriceVisible?: boolean;
  mortgage_broker_name?: string | null;
  internal_reference?: string | null;
  isShowInternalRef?: boolean;

  created_at?: string;
  updated_at?: string;

  inquiries_count?: number;
  contact_agent_ids?: UUID[];
  is_shared?: boolean | null;
  shared_date?: string | null;

  has_pending_edits?: boolean;
  user_type?: string;
  user?: {
    id: UUID;
    email: string;
    avatar_url?: string | null;
    address?: string | null;
    first_name: string;
    last_name: string;
    phone: string;
    summary?: string | null;
    specialties?: string | null;
    locations_serviced?: string | null;
    vid_link?: string | null;
    business_name?: string | null;
    testimonials?: string | null;
    user_type: string;
    is_active: "true" | "false";
    website?: string | null;
    created_at: string;
    updated_at: string;
  };
}

export interface GetAllListingsParams {
  page?: number;
}
export type ListingStatusDropdown =
  | "all"
  | "active"
  | "sold"
  | "not-sold"
  | "not-to-answer";

export type SortField =
  | "business_title"
  | "business_type"
  | "listing_status"
  | "status"
  | "views"
  | "duplicacyPercentage"
  | "created_at"
  | "updated_at";

export type SortOrder = "asc" | "desc";

export interface GetAllListingsBody {
  search_query?: string;
  industry?: UUID[];
  user_type?: Role[];
  status?: Status;
  listing_status?: ListingStatusDropdown;
  limit?: number;
}
export interface ListingsResponse extends IResponse<ListingItem[]> {
  statusCode: number;
  pagination: PaginationMeta;
}

export interface ListingStatusUpdateResponse {
  listing_id: UUID;
  old_status: Status;
  new_status: Status;
  notice: string;
}
export interface ListingStatusUpdatePayload {
  listing_status: Status;
  notice?: string;
  isHide?: boolean;
}
