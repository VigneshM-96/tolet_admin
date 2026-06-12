export type UserType = "business-brokers" | string;

export interface InquiryUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  user_type: UserType;
}

export interface BusinessInquiry {
  sender_id: string;
  receiver_id: string;
  id: string;

  email: string;
  message: string;

  name: string;
  mobile: string;
  preferred_location: string;

  created_at: string; // ISO string
  updated_at: string; // ISO string

  sender: InquiryUser;
  receiver: InquiryUser;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface GetAllBusinessInquiriesResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: BusinessInquiry[];
  pagination: Pagination;
}
