import type { PaginationMeta } from "./common.interface";

export interface LocationPayload {
  postcode: string;
  locality: string;
  state: string;

  SA1_NAME_2021?: string;
  SA2_NAME_2021?: string;
  SA3_NAME_2021?: string;
  SA4_NAME_2021?: string;

  long?: number;
  lat?: number;
  Lat_precise?: number;
  Long_precise?: number;
  lgaregion?: string;
  lgacode?: string;
  RA_2021_NAME?: string;
}

export interface LocationItem extends LocationPayload {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface LocationsResponse {
  data: LocationItem[];
  pagination: PaginationMeta;
}

export type LocationCreatePayload = LocationPayload;
export type LocationUpdatePayload = LocationPayload;

export interface BulkDeletePayload {
  ids: string[];
}