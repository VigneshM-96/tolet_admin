import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { Admin, AdminCreatePayload, AdminUpdatePayload } from "@/common/admin.interface";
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

export type PropertyStatus = "pending" | "approved" | "rejected" | "hold" | "closed";

export type PropertyCloseReason = "rented_out" | "rented_elsewhere" | "no_reason";
export type SellPropertyCloseReason =
  | "sold_out"
  | "sold_elsewhere"
  | "no_reason";

export const PROPERTY_CLOSE_REASONS: { value: PropertyCloseReason; label: string }[] = [
  { value: "rented_out", label: "Property rented out" },
  { value: "rented_elsewhere", label: "Rented through another platform" },
  { value: "no_reason", label: "Closing without providing a reason" },
];

/** Set when a listing is closed (closing replaces deletion). */
export interface PropertyCloseInfo {
  closeReason?: PropertyCloseReason | null;
  closedAt?: string | null;
  closedBy?: "owner" | "admin" | null;
}

export interface Property extends PropertyCloseInfo {
  _id: string;
  status: PropertyStatus;
  type?: "direct_owner" | "broker_property" | null;
  propertyType?: string | null;
  city?: string | null;
  locality?: string | null;
  state?: string | null;
  title: string;
  price?: number | null;
  apartmentType?: string | null;
  bedRoomCount?: number | null;
  createdAt?: string | null;
  /** Unique detail-page views */
  viewCount?: number;
  owner?: {
    _id: string;
    name?: string | null;
    phone?: string | null;
    role?: string | null;
  } | null;
}

export interface PropertyDetail extends PropertyCloseInfo {
  _id: string;
  status: PropertyStatus;
  comments?: string | null;
  type?: "direct_owner" | "broker_property" | null;
  propertyType?: string | null;
  apartmentType?: string | null;
  locality?: string | null;
  city?: string | null;
  state?: string | null;
  bedRoomCount?: number | null;
  bathroomCount?: number | null;
  balconyCount?: number | null;
  floorNumber?: number | null;
  totalNumberOfFloor?: number | null;
  propertyFacing?: string | null;
  furnishedType?: string | null;
  preferredTenant?: string | null;
  ownerAtPlace?: string | null;
  petsAllowed?: string | null;
  eAgreementType?: string | null;
  isBrokerExcuse?: boolean | null;
  roomCount?: number | null;
  cabinCount?: number | null;
  meetingHallCount?: number | null;
  unitConfig?: string | null;
  gender?: string | null;
  occupancy?: string | null;
  sqFt?: string | null;
  propertyAge?: string | null;
  availableFrom?: string | null;
  preferredTimeToTalk?: string[] | null;
  waterResource?: string | null;
  availableAmenities?: { _id: string; title: string }[] | null;
  monthlyRent?: number | null;
  maintenance?: number | null;
  securityDeposit?: string | null;
  electricityBill?: string | null;
  paidRentalVia?: string | null;
  noticePeriod?: string | null;
  additionalDetails?: string | null;
  photos?: { _id: string; url: string }[] | null;
  user?: {
    _id: string;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    role?: string | null;
  } | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  /** Unique detail-page views */
  viewCount?: number;
}

export interface PropertyListParams {
  status?: PropertyStatus;
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Listing fields an admin may correct. Mirrors the server's allowlist in
 * admin.property.validation.js — anything not named there is rejected with a
 * 400, so the two lists are meant to be kept in step.
 */
export interface PropertyEditableFields {
  propertyType?: string | null;
  apartmentType?: string | null;
  rentType?: string | null;
  unitConfig?: string | null;
  locality?: string | null;
  city?: string | null;
  state?: string | null;
  propertyFacing?: string | null;
  furnishedType?: string | null;
  preferredTenant?: string | null;
  ownerAtPlace?: string | null;
  petsAllowed?: string | null;
  eAgreementType?: string | null;
  gender?: string | null;
  occupancy?: string | null;
  sqFt?: string | null;
  propertyAge?: string | null;
  availableFrom?: string | null;
  waterResource?: string | null;
  securityDeposit?: string | null;
  electricityBill?: string | null;
  paidRentalVia?: string | null;
  noticePeriod?: string | null;
  additionalDetails?: string | null;
  bedRoomCount?: number | null;
  bathroomCount?: number | null;
  balconyCount?: number | null;
  roomCount?: number | null;
  cabinCount?: number | null;
  meetingHallCount?: number | null;
  floorNumber?: number | null;
  totalNumberOfFloor?: number | null;
  leaseMonths?: number | null;
  monthlyRent?: number | null;
  maintenance?: number | null;
  isNegotiable?: boolean;
  isBrokerExcuse?: boolean;
}

/** Why the owner was or was not emailed about a comment. */
export interface PropertyNotificationResult {
  sent: boolean;
  to?: string;
  reason?:
    | "notifications-disabled"
    | "no-comment"
    | "comment-unchanged"
    | "owner-has-no-email"
    | "send-failed";
  error?: string;
}

export interface UpdatePropertyStatusPayload extends PropertyEditableFields {
  /** Optional: a field edit does not have to restate the status. */
  status?: PropertyStatus;
  /** Only read by the server when `status` is "closed". */
  closeReason?: PropertyCloseReason | null;
  comments?: string;
  /** Defaults to true server-side; false saves the comment without emailing. */
  notifyOwner?: boolean;
}

export interface UpdatePropertyResult extends PropertyDetail {
  notification?: PropertyNotificationResult;
}

export type PaymentStatus =
  | "created"
  | "paid"
  | "failed"
  | "refunded"
  | "partially_refunded";

export interface Payment {
  _id: string;
  status: PaymentStatus;
  gateway: string;
  orderId: string;
  paymentId: string | null;
  amount: number;
  amountInr: number;
  currency: string;
  paymentMethod: string | null;
  paidAt: string | null;
  createdAt: string | null;
  propertyId: string | null;
  propertyTitle: string | null;
  propertyCity: string | null;
  user: {
    _id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
    role: string | null;
  } | null;
}

export interface PaymentPartyRef {
  _id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  isChannelPartner?: boolean;
}

export interface PaymentPropertyRef {
  _id: string;
  propertyType?: string | null;
  apartmentType?: string | null;
  locality?: string | null;
  city?: string | null;
  state?: string | null;
  bedRoomCount?: number | null;
  occupancy?: string | null;
  monthlyRent?: number | null;
  /** Property owner (landlord/broker) */
  user?: PaymentPartyRef | null;
}

export interface PaymentDetail {
  _id: string;
  status: PaymentStatus;
  gateway: string;
  orderId: string;
  paymentId: string | null;
  amount: number;
  currency: string;
  paymentMethod: string | null;
  paidAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
  refundId: string | null;
  refundedAmount: number | null;
  receipt: string | null;
  notes?: Record<string, unknown> | null;
  createdAt: string | null;
  updatedAt: string | null;
  user: PaymentPartyRef | null;
  property: PaymentPropertyRef | null;
}

export interface PaymentListParams {
  status?: PaymentStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface RefundPaymentPayload {
  amount?: number;
  speed?: string;
  notes?: Record<string, string>;
}

export type UserStatus = "Active" | "Inactive";
export type UserRole = "tenant" | "landlord" | "broker";

export interface AppUser {
  _id: string;
  name: string | null;
  email: string | null;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  isVerified: boolean;
  isApproved: boolean;
  isChannelPartner: boolean;
  dob: string | null;
  address: string | null;
  kycType: string | null;
  kycVerified: boolean;
  /** Server-issued, read-only. */
  reffrenceId: string | null;
  createdAt: string | null;
}

/** A landlord's or broker's listing allowance, as computed by the server. */
export interface ListingQuota {
  /** Every listing the user has ever created (free and paid). */
  used: number;
  /** Standard free listings + every admin-granted bonus listing. */
  freeLimit: number;
  /** Free listings still available (standard + bonus). */
  remaining: number;
  nextIsFree: boolean;
  /** The standard free allowance every user gets. */
  baseFreeLimit: number;
  baseRemaining: number;
  /** Admin-granted bonus listings still available. */
  bonusCredits: number;
  /** Admin-granted bonus listings already used. */
  bonusUsed: number;
  freeUsed: number;
}

/** Exactly one of: add n more, or set to exactly n. */
export type ListingCreditsPayload = { add: number } | { set: number };

export interface UserDetail {
  _id: string;
  /** Only for landlords and brokers; null for tenants. */
  listingQuota?: ListingQuota | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  isVerified: boolean;
  isApproved: boolean;
  isChannelPartner: boolean;
  dob?: string | null;
  address?: string | null;
  kycType?: string | null;
  kycVerified?: boolean;
  /** Server-issued, read-only. */
  reffrenceId?: string | null;
  reraNum?: string | null;
  file?: string | null;
  servingArea?: string | null;
  postalCode?: string | null;
  idFront?: string | null;
  idBack?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface UserListParams {
  status?: UserStatus;
  role?: UserRole;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UpdateUserPayload {
  status: UserStatus;
  isApproved?: boolean;
  role?: UserRole;
  isChannelPartner?: boolean;
  /** "YYYY-MM-DD", or "" to clear. */
  dob?: string;
  /** One of KYC_TYPES, or "" to clear. */
  kycType?: string;
  kycVerified?: boolean;
  address?: string;
  reraNum?: string;
}

/** Document types accepted for KYC. Mirrors KYC_TYPES on the server. */
export const KYC_TYPES = ["aadhaar", "pan", "passport", "driving_license", "voter_id"] as const;

export type AdminRole = "superadmin" | "admin" | "manager";

export type CreateAdminPayload = Omit<AdminCreatePayload, "role"> & {
  role: AdminRole;
};

export type UpdateAdminPayload = Omit<AdminUpdatePayload, "role"> & {
  role?: AdminRole;
  password?: string;
};

export type DashboardChartPeriod = "week" | "month" | "year";

export interface DashboardSummary {
  totalUsers: number;
  totalProperties: number;
  totalPayments: number;
  pendingApprovals: number;
  pendingProperties: number;
  pendingUserApprovals: number;
  /** Unique listing views across all owners */
  totalPropertyViews: number;
  /** Unique views on listings owned by landlords */
  landlordPropertyViews: number;
  /** Unique views on listings owned by channel partners (role `broker`) */
  channelPartnerPropertyViews: number;
}

export interface DashboardChartPoint {
  label: string;
  date: string;
  count: number;
}

export interface PaymentsChartPoint extends DashboardChartPoint {
  amountInr: number;
}

export interface DashboardChartResponse<T extends DashboardChartPoint = DashboardChartPoint> {
  period: DashboardChartPeriod;
  data: T[];
}

// ─── Admin activity logs (superadmin only) ───────────────────────────────────

export interface AdminLogEntry {
  _id: string;
  admin?: string | null;
  adminName?: string | null;
  adminEmail?: string | null;
  adminRole?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  summary?: string | null;
  method?: string | null;
  path?: string | null;
  statusCode?: number | null;
  success: boolean;
  meta?: Record<string, unknown> | null;
  ip?: string | null;
  userAgent?: string | null;
  createdAt: string;
}

export interface AdminLogPage {
  items: AdminLogEntry[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminLogListParams {
  adminId?: string;
  action?: string;
  entityType?: string;
  success?: "true" | "false";
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface AdminLogFilters {
  actions: string[];
  entityTypes: string[];
  admins: { _id: string; name: string | null; email: string | null }[];
}

// ─── Contact Us messages ─────────────────────────────────────────────────────

export type ContactStatus = "new" | "in_progress" | "resolved" | "closed";

/** Mirrors INQUIRY_TYPES on the server and the website's form dropdown. */
export const CONTACT_INQUIRY_TYPES = [
  "General Inquiry",
  "Property Listing",
  "Rental Support",
  "Technical Issue",
  "Partnership",
  "Report Issue",
] as const;

export type ContactInquiryType = (typeof CONTACT_INQUIRY_TYPES)[number];

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  inquiryType: ContactInquiryType;
  message: string;
  status: ContactStatus;
  adminNotes?: string | null;
  source: "website" | "admin";
  ip?: string | null;
  userAgent?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactListParams {
  status?: ContactStatus;
  inquiryType?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ContactListResult {
  data: ContactMessage[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  /** Totals per status across the whole inbox, ignoring the current filters. */
  counts: Partial<Record<ContactStatus, number>>;
}

export interface ContactPayload {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  inquiryType?: ContactInquiryType;
  message?: string;
  status?: ContactStatus;
  adminNotes?: string;
}

// ─── Data exports (superadmin only) ──────────────────────────────────────────

export type ExportFormat = "csv" | "xlsx" | "pdf";

export interface ExportColumn {
  key: string;
  header: string;
}

export interface ExportReport {
  key: string;
  label: string;
  description: string;
  /** Names of the filters this report accepts, e.g. ["from","to","role"]. */
  filters: string[];
  columnCount: number;
  columns: ExportColumn[];
}

export interface ExportFilterOption {
  value: string;
  label: string;
}

export interface ExportCatalog {
  reports: ExportReport[];
  formats: { key: ExportFormat; extension: string }[];
  filterOptions: {
    role: ExportFilterOption[];
    userStatus: ExportFilterOption[];
    propertyStatus: ExportFilterOption[];
    paymentStatus: ExportFilterOption[];
    contactStatus: ExportFilterOption[];
    sector: ExportFilterOption[];
    listingType: ExportFilterOption[];
    purpose: ExportFilterOption[];
    gateway: ExportFilterOption[];
  };
  limits: { maxRows: number; maxPdfRows: number; previewRows: number };
}

export interface ExportFilters {
  from?: string;
  to?: string;
  role?: string;
  status?: string;
  sector?: string;
  listingType?: string;
  purpose?: string;
  gateway?: string;
}

export interface ExportPreview {
  report: string;
  label: string;
  totalRows: number;
  previewRows: Record<string, unknown>[];
  columns: ExportColumn[];
  filterSummary: string;
  exceedsLimit: boolean;
  limit: number;
}

/** Drops empty values so the query string carries only real filters. */
export const exportQueryString = (filters: ExportFilters): string => {
  const qp = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v !== undefined && v !== null && v !== "") qp.set(k, String(v));
  }
  return qp.toString();
};

/**
 * Download an export as a file.
 *
 * Deliberately a plain fetch rather than an RTK Query endpoint: the response is
 * a one-off binary file, not cacheable state, and two things here need the raw
 * Response — the server-chosen filename in Content-Disposition, and the JSON
 * error body returned on 413 when a report exceeds its row cap. Going through
 * the cache would also retain every exported file in memory.
 */
export const downloadExport = async (
  report: string,
  format: ExportFormat,
  filters: ExportFilters = {},
): Promise<{ fileName: string; size: number }> => {
  const token = localStorage.getItem("token");
  const qs = exportQueryString({ ...filters });
  const url = `${baseUrl}/admin/export/${report}?format=${format}${qs ? `&${qs}` : ""}`;

  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    // Errors come back as the API's usual JSON envelope, so the row-cap message
    // can be shown verbatim instead of a bare status code.
    let message = `Export failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.message) message = body.message;
    } catch {
      // Non-JSON error body — keep the status-code message.
    }
    throw new Error(message);
  }

  const disposition = response.headers.get("content-disposition") ?? "";
  const fileName =
    disposition.match(/filename="([^"]+)"/)?.[1] ?? `tolet-${report}.${format}`;

  const blob = await response.blob();

  // Anchor-click is what lets the browser name the file; the object URL is
  // revoked straight after so the blob is not held for the life of the page.
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);

  return { fileName, size: blob.size };
};

export interface SellAdminListing {
  _id: string;
  title: string;
  status: PropertyStatus;
  listingType?: string | null;
  propertyCategory?: string | null;
  propertySubType?: string | null;
  city?: string | null;
  locality?: string | null;
  expectedPrice?: number | null;
  photoCount?: number;
  viewCount?: number;
  cover?: string | null;
  submittedAt?: string | null;
  createdAt?: string | null;
  owner?: {
    _id?: string;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    role?: string | null;
  } | null;
}

export interface SellAdminListResponse {
  items: SellAdminListing[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  counts: Record<string, number>;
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
    "SellProperties",
    "Payments",
    "Admins",
    "Logs",
    "Exports",
    "BlogCategories",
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

    getAdminSellProperties: builder.query<SellAdminListResponse, PropertyListParams>({
      query: ({ status, search, page = 1, limit = 20 } = {}) => {
        const queryParams = new URLSearchParams();
        if (status) queryParams.set("status", status);
        if (search) queryParams.set("search", search);
        queryParams.set("page", String(page));
        queryParams.set("limit", String(limit));
        return `/admin/sell-property?${queryParams.toString()}`;
      },
      transformResponse: (response: { success: boolean; data: SellAdminListResponse }) =>
        response.data,
      providesTags: ["SellProperties"],
    }),


    getAdminSellPropertyById: builder.query<Record<string, any>, string>({
  query: (id) => `/admin/sell-property/${id}`,
  transformResponse: (response: { success: boolean; data: Record<string, any> }) =>
    response.data,
  providesTags: (_result, _error, id) => [{ type: "SellProperties", id }],
}),

    updateAdminSellPropertyStatus: builder.mutation<
      SellAdminListing,
      { id: string; status: PropertyStatus; comments?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/sell-property/${id}/status`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: { success: boolean; data: SellAdminListing }) =>
        response.data,
      invalidatesTags: ["SellProperties"],
    }),


    closeAdminSellProperty: builder.mutation<
  Record<string, any>,
  { id: string; reason: SellPropertyCloseReason }
>({
  query: ({ id, reason }) => ({
    url: `/admin/sell-property/${id}/close`,
    method: "PATCH",
    body: { reason },
  }),
  transformResponse: (response: {
    success: boolean;
    data: Record<string, any>;
  }) => response.data,
  invalidatesTags: ["SellProperties"],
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

    getPropertyById: builder.query<PropertyDetail, string>({
      query: (id) => `/admin/property/${id}`,
      transformResponse: (response: { success: boolean; data: PropertyDetail }) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Properties", id }],
    }),

    updatePropertyStatus: builder.mutation<
      UpdatePropertyResult & { message?: string },
      { id: string } & UpdatePropertyStatusPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/property/${id}`,
        method: "PUT",
        // Spread rather than picked field by field, so adding an editable field
        // to the payload type does not also require editing this line. Unknown
        // keys are rejected by the server's allowlist.
        body,
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: UpdatePropertyResult;
      }) => ({ ...response.data, message: response.message }),
      invalidatesTags: ["Properties"],
    }),

    deletePropertyPhoto: builder.mutation<
      { removedPhotoId: string; remainingPhotos: number; message?: string },
      { id: string; photoId: string }
    >({
      query: ({ id, photoId }) => ({
        url: `/admin/property/${id}/photos/${photoId}`,
        method: "DELETE",
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: { removedPhotoId: string; remainingPhotos: number };
      }) => ({ ...response.data, message: response.message }),
      invalidatesTags: ["Properties"],
    }),

    closeProperty: builder.mutation<
      { closed: boolean; alreadyClosed?: boolean; id: string },
      { id: string; reason: PropertyCloseReason }
    >({
      query: ({ id, reason }) => ({
        url: `/admin/property/${id}/close`,
        method: "PATCH",
        body: { reason },
      }),
      transformResponse: (response: {
        success: boolean;
        data: { closed: boolean; alreadyClosed?: boolean; id: string };
      }) => response.data,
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

    getPayments: builder.query<Payment[], PaymentListParams>({
      query: ({ status, search, page = 1, limit = 20 } = {}) => {
        const queryParams = new URLSearchParams();
        if (status) queryParams.set("status", status);
        if (search) queryParams.set("search", search);
        queryParams.set("page", String(page));
        queryParams.set("limit", String(limit));
        const qs = queryParams.toString();
        return `/admin/payment${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (response: { success: boolean; data: Payment[] }) => response.data,
      providesTags: ["Payments"],
    }),

    getPaymentById: builder.query<PaymentDetail, string>({
      query: (id) => `/admin/payment/${id}`,
      transformResponse: (response: { success: boolean; data: PaymentDetail }) =>
        response.data,
      providesTags: (_result, _error, id) => [{ type: "Payments", id }],
    }),

    refundPayment: builder.mutation<
      { payment: Record<string, unknown>; razorpayRefund: Record<string, unknown> },
      { id: string } & RefundPaymentPayload
    >({
      query: ({ id, amount, speed, notes }) => ({
        url: `/admin/payment/${id}`,
        method: "PUT",
        body: { amount, speed, notes },
      }),
      transformResponse: (response: {
        success: boolean;
        data: { payment: Record<string, unknown>; razorpayRefund: Record<string, unknown> };
      }) => response.data,
      invalidatesTags: ["Payments"],
    }),

    syncPayment: builder.mutation<Record<string, unknown>, string>({
      query: (id) => ({
        url: `/admin/payment/${id}/sync`,
        method: "POST",
      }),
      transformResponse: (response: { success: boolean; data: Record<string, unknown> }) =>
        response.data,
      invalidatesTags: ["Payments"],
    }),

    deletePayment: builder.mutation<{ deleted: boolean; id: string }, string>({
      query: (id) => ({
        url: `/admin/payment/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { success: boolean; data: { deleted: boolean; id: string } }) =>
        response.data,
      invalidatesTags: ["Payments"],
    }),

    bulkDeletePayments: builder.mutation<
      { requestedCount: number; deletedCount: number; ids: string[] },
      { ids: string[] }
    >({
      query: ({ ids }) => ({
        url: "/admin/payment/bulk",
        method: "DELETE",
        body: { ids },
      }),
      transformResponse: (
        response: {
          success: boolean;
          data: { requestedCount: number; deletedCount: number; ids: string[] };
        },
      ) => response.data,
      invalidatesTags: ["Payments"],
    }),

    getUsers: builder.query<AppUser[], UserListParams>({
      query: ({ status, role, search, page = 1, limit = 20 } = {}) => {
        const queryParams = new URLSearchParams();
        if (status) queryParams.set("status", status);
        if (role) queryParams.set("role", role);
        if (search) queryParams.set("search", search);
        queryParams.set("page", String(page));
        queryParams.set("limit", String(limit));
        const qs = queryParams.toString();
        return `/admin/user${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (response: { success: boolean; data: AppUser[] }) => response.data,
      providesTags: ["Users"],
    }),

    getUserById: builder.query<UserDetail, string>({
      query: (id) => `/admin/user/${id}`,
      transformResponse: (response: { success: boolean; data: Record<string, unknown> }) => {
        const data = response.data;
        return {
          _id: String(data._id ?? ""),
          name: (data.name as string | null) ?? null,
          email: (data.email as string | null) ?? null,
          phone: (data.phone as string | null) ?? null,
          role: (data.role as UserRole) ?? "tenant",
          status: (data.status as UserStatus) ?? "Active",
          isVerified: Boolean(data.isVerified),
          isApproved: Boolean(data.isApproved),
          isChannelPartner: Boolean(data.isChannelPartner),
          dob: (data.dob as string | null) ?? null,
          address: (data.address as string | null) ?? null,
          kycType: (data.kycType as string | null) ?? null,
          kycVerified: Boolean(data.kycVerified),
          reffrenceId: (data.reffrenceId as string | null) ?? null,
          reraNum: (data.reraNum as string | null) ?? null,
          file: (data.file as string | null) ?? null,
          servingArea: (data.servingArea as string | null) ?? null,
          postalCode: (data.postalCode as string | null) ?? null,
          idFront: (data.idFront as string | null) ?? null,
          idBack: (data.idBack as string | null) ?? null,
          createdAt: (data.createdAt as string | null) ?? null,
          updatedAt: (data.updatedAt as string | null) ?? null,
          listingQuota: (data.listingQuota as ListingQuota | null) ?? null,
        };
      },
      providesTags: (_result, _error, id) => [{ type: "Users", id }],
    }),

    updateUser: builder.mutation<Record<string, unknown>, { id: string } & UpdateUserPayload>({
      query: ({ id, ...body }) => ({
        url: `/admin/user/${id}`,
        method: "PUT",
        body,
      }),
      transformResponse: (response: { success: boolean; data: Record<string, unknown> }) =>
        response.data,
      invalidatesTags: ["Users"],
    }),

    updateListingCredits: builder.mutation<
      { userId: string; listingQuota: ListingQuota },
      { id: string } & ListingCreditsPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/user/${id}/listing-credits`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: {
        success: boolean;
        data: { userId: string; listingQuota: ListingQuota };
      }) => response.data,
      invalidatesTags: ["Users"],
    }),

    deleteUser: builder.mutation<
      {
        deleted: boolean;
        id: string;
        relatedDeleted: { otps: number; properties: number; payments: number };
      },
      string
    >({
      query: (id) => ({
        url: `/admin/user/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: {
        success: boolean;
        data: {
          deleted: boolean;
          id: string;
          relatedDeleted: { otps: number; properties: number; payments: number };
        };
      }) => response.data,
      invalidatesTags: ["Users"],
    }),

    bulkDeleteUsers: builder.mutation<
      {
        requestedCount: number;
        deletedCount: number;
        ids: string[];
        relatedDeleted: { otps: number; properties: number; payments: number };
      },
      { ids: string[] }
    >({
      query: ({ ids }) => ({
        url: "/admin/user/bulk",
        method: "DELETE",
        body: { ids },
      }),
      transformResponse: (response: {
        success: boolean;
        data: {
          requestedCount: number;
          deletedCount: number;
          ids: string[];
          relatedDeleted: { otps: number; properties: number; payments: number };
        };
      }) => response.data,
      invalidatesTags: ["Users"],
    }),

    getAdmins: builder.query<Admin[], void>({
      query: () => "/admin/auth/list",
      transformResponse: (response: { success: boolean; data: Record<string, unknown>[] }) =>
        response.data.map((item) => normalizeAdmin(item)),
      providesTags: ["Admins"],
    }),

    getAdminById: builder.query<Admin, string>({
      query: (id) => `/admin/auth/${id}`,
      transformResponse: (response: { success: boolean; data: Record<string, unknown> }) =>
        normalizeAdmin(response.data),
      providesTags: (_result, _error, id) => [{ type: "Admins", id }],
    }),

    createAdmin: builder.mutation<Admin, CreateAdminPayload>({
      query: (body) => ({
        url: "/admin/auth/create",
        method: "POST",
        body,
      }),
      transformResponse: (response: { success: boolean; data: Record<string, unknown> }) =>
        normalizeAdmin(response.data),
      invalidatesTags: ["Admins"],
    }),

    updateAdmin: builder.mutation<Admin, { id: string; body: UpdateAdminPayload }>({
      query: ({ id, body }) => ({
        url: `/admin/auth/${id}`,
        method: "PUT",
        body,
      }),
      transformResponse: (response: { success: boolean; data: Record<string, unknown> }) =>
        normalizeAdmin(response.data),
      invalidatesTags: ["Admins"],
    }),

    deleteAdmin: builder.mutation<Admin, string>({
      query: (id) => ({
        url: `/admin/auth/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { success: boolean; data: Record<string, unknown> }) =>
        normalizeAdmin(response.data),
      invalidatesTags: ["Admins"],
    }),

    getDashboardSummary: builder.query<DashboardSummary, void>({
      query: () => "/admin/dashboard/summary",
      transformResponse: (response: { success: boolean; data: DashboardSummary }) => response.data,
      providesTags: ["Dashboard"],
    }),

    getPropertiesChart: builder.query<DashboardChartResponse, DashboardChartPeriod>({
      query: (period) => `/admin/dashboard/properties-chart?period=${period}`,
      transformResponse: (response: { success: boolean; data: DashboardChartResponse }) =>
        response.data,
      providesTags: ["Dashboard"],
    }),

    getPaymentsChart: builder.query<
      DashboardChartResponse<PaymentsChartPoint>,
      DashboardChartPeriod
    >({
      query: (period) => `/admin/dashboard/payments-chart?period=${period}`,
      transformResponse: (response: {
        success: boolean;
        data: DashboardChartResponse<PaymentsChartPoint>;
      }) => response.data,
      providesTags: ["Dashboard"],
    }),
    getAdminLogs: builder.query<AdminLogPage, AdminLogListParams>({
      query: ({ page = 1, limit = 25, ...rest } = {}) => {
        const qp = new URLSearchParams();
        for (const [k, v] of Object.entries(rest)) {
          if (v !== undefined && v !== "") qp.set(k, String(v));
        }
        qp.set("page", String(page));
        qp.set("limit", String(limit));
        return `/admin/logs?${qp.toString()}`;
      },
      transformResponse: (r: { success: boolean; data: AdminLogPage }) => r.data,
      providesTags: ["Logs"],
    }),

    getAdminLogFilters: builder.query<AdminLogFilters, void>({
      query: () => "/admin/logs/filters",
      transformResponse: (r: { success: boolean; data: AdminLogFilters }) => r.data,
      providesTags: ["Logs"],
    }),

    getAdminLogById: builder.query<AdminLogEntry, string>({
      query: (id) => `/admin/logs/${id}`,
      transformResponse: (r: { success: boolean; data: AdminLogEntry }) => r.data,
      providesTags: ["Logs"],
    }),

    deleteAdminLog: builder.mutation<{ deletedCount: number }, string>({
      query: (id) => ({ url: `/admin/logs/${id}`, method: "DELETE" }),
      transformResponse: (r: { success: boolean; data: { deletedCount: number } }) => r.data,
      // The deletion is itself logged, so the list must refetch to show it.
      invalidatesTags: ["Logs"],
    }),

    bulkDeleteAdminLogs: builder.mutation<
      { requestedCount: number; deletedCount: number; ids: string[] },
      string[]
    >({
      query: (ids) => ({ url: "/admin/logs/bulk", method: "DELETE", body: { ids } }),
      transformResponse: (r: {
        success: boolean;
        data: { requestedCount: number; deletedCount: number; ids: string[] };
      }) => r.data,
      invalidatesTags: ["Logs"],
    }),

    getContacts: builder.query<ContactListResult, ContactListParams>({
      query: ({ page = 1, limit = 20, ...rest } = {}) => {
        const qp = new URLSearchParams();
        for (const [k, v] of Object.entries(rest)) {
          if (v !== undefined && v !== "") qp.set(k, String(v));
        }
        qp.set("page", String(page));
        qp.set("limit", String(limit));
        return `/admin/contact?${qp.toString()}`;
      },
      transformResponse: (r: { success: boolean; data: ContactListResult }) => r.data,
      providesTags: ["Contact Us"],
    }),

    createContact: builder.mutation<ContactMessage, ContactPayload>({
      query: (body) => ({ url: "/admin/contact", method: "POST", body }),
      transformResponse: (r: { success: boolean; data: ContactMessage }) => r.data,
      invalidatesTags: ["Contact Us"],
    }),

    updateContact: builder.mutation<ContactMessage, { id: string } & ContactPayload>({
      query: ({ id, ...body }) => ({ url: `/admin/contact/${id}`, method: "PUT", body }),
      transformResponse: (r: { success: boolean; data: ContactMessage }) => r.data,
      invalidatesTags: ["Contact Us"],
    }),

    deleteContact: builder.mutation<{ deleted: boolean; id: string }, string>({
      query: (id) => ({ url: `/admin/contact/${id}`, method: "DELETE" }),
      transformResponse: (r: { success: boolean; data: { deleted: boolean; id: string } }) =>
        r.data,
      invalidatesTags: ["Contact Us"],
    }),

    bulkDeleteContacts: builder.mutation<
      { requestedCount: number; deletedCount: number; ids: string[] },
      string[]
    >({
      query: (ids) => ({ url: "/admin/contact/bulk", method: "DELETE", body: { ids } }),
      transformResponse: (r: {
        success: boolean;
        data: { requestedCount: number; deletedCount: number; ids: string[] };
      }) => r.data,
      invalidatesTags: ["Contact Us"],
    }),

    getExportCatalog: builder.query<ExportCatalog, void>({
      query: () => "/admin/export/reports",
      transformResponse: (r: { success: boolean; data: ExportCatalog }) => r.data,
      providesTags: ["Exports"],
    }),

    getExportPreview: builder.query<ExportPreview, { report: string; filters: ExportFilters }>({
      query: ({ report, filters }) => {
        const qs = exportQueryString(filters);
        return `/admin/export/${report}/preview${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (r: { success: boolean; data: ExportPreview }) => r.data,
      providesTags: ["Exports"],
    }),
  }),
});

export const {
  useCheckTokenExpiryQuery,
  useGetPropertiesQuery,
  useGetAdminSellPropertiesQuery,
  useGetAdminSellPropertyByIdQuery,
  useUpdateAdminSellPropertyStatusMutation,
  useCloseAdminSellPropertyMutation,
  useGetPropertyByIdQuery,
  useUpdatePropertyStatusMutation,
  useDeletePropertyPhotoMutation,
  useDeletePropertyMutation,
  useClosePropertyMutation,
  useBulkDeletePropertiesMutation,
  useGetPaymentsQuery,
  useGetPaymentByIdQuery,
  useRefundPaymentMutation,
  useSyncPaymentMutation,
  useDeletePaymentMutation,
  useBulkDeletePaymentsMutation,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useUpdateListingCreditsMutation,
  useDeleteUserMutation,
  useBulkDeleteUsersMutation,
  useGetAdminsQuery,
  useGetAdminByIdQuery,
  useCreateAdminMutation,
  useUpdateAdminMutation,
  useDeleteAdminMutation,
  useGetDashboardSummaryQuery,
  useGetPropertiesChartQuery,
  useGetPaymentsChartQuery,
  useGetAdminLogsQuery,
  useGetAdminLogFiltersQuery,
  useGetAdminLogByIdQuery,
  useDeleteAdminLogMutation,
  useBulkDeleteAdminLogsMutation,
  useGetContactsQuery,
  useCreateContactMutation,
  useUpdateContactMutation,
  useDeleteContactMutation,
  useBulkDeleteContactsMutation,
  useGetExportCatalogQuery,
  useGetExportPreviewQuery,
} = api;

export type { AdminLoginResponse };
