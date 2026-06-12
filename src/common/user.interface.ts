import type { PaginationMeta } from "./common.interface";

export type USER_TYPE = "private-seller" | "business-brokers" | "buying-business";
export type IS_ACTIVE = "active" | "inactive" | "new" | "dormant";
export type USER_STATUS = "new" | "active" | "dormant" | "inactive";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  user_type: USER_TYPE;
  is_active: IS_ACTIVE;
  status: USER_STATUS;
  created_at: string;
  updated_at: string;
  listings_count: number;
  restrictions: unknown[];
}

export interface UsersListResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: User[];
  pagination: PaginationMeta;
}

export interface ToggleUserStatusResponse {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: IS_ACTIVE;
}

export type ISODateString = string;

export interface Agent {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
  photo_url: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface UserDetails {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  user_type: USER_TYPE;

  avatar_url: string | null;
  is_active: "true" | "false";
  status?: USER_STATUS;

  created_at: ISODateString;
  updated_at: ISODateString;

  business_name: string | null;
  website: string | null;
  address: string | null;

  summary: string | null;
  specialties: string | null;

  locations_serviced: string | null;
  vid_link: string | null;
  testimonials: string | null;

  phone: string | null;
  listings_count: number;

  agents: Agent[];
}


export interface UserAccessLog {
  id: string;  
  ip: string; 
  country: string;
  address: string;
  user_id: string;  
  created_at: string; 
  updated_at: string;
}
