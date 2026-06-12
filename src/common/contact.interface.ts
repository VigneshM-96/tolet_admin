import type { IResponse, PaginationMeta } from "./common.interface";

export interface ContactUsItem {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_replied: boolean;
  reply_msg: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  data: T;
  pagination: PaginationMeta;
}

export type ContactUsListResponse = PaginatedResponse<ContactUsItem[]>;

export interface BulkDeletePayload {
  ids: string[];
  excludedIds?: string[];
  isAllSelected: boolean;
}

export interface UpdateContactUsPayload {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  is_replied: boolean;
  reply_msg: string;
}

export type UpdateContactUsResponse = IResponse<ContactUsItem>;
