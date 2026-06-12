import type { SortValue } from "./filter-options";

export interface SearchFilters {
  search_query?: string;
  industry?: string[];
  location?: string;
  min_price?: number | null;
  max_price?: number | null;
  revenue?: string;
  business_type?: string[];
  management_type?: string[];
  seller_type?: string[];
  start_date?: string;
  end_date?: string;
  sort_by?: SortValue;
  sort_order?: "asc" | "desc";
  limit?: number;
  distance?: number;
  isChattelSale?: boolean | null;
}

export type SeoLandingConfig = {
  category: string;
  location?: string;
  subLocation?: string;
  metaTitle: string;
  metaDescription: string;
  heading: string;
  intro: string;
  initialFilters: Partial<SearchFilters>;
};

export type BusinessFilterRow = SeoLandingConfig & {
  id: string;
  order?: number;
  isActive?: boolean;
  created_at?: string;
  updated_at?: string;
};

export interface XmlMetadataResponse {
  success: boolean;
  statusCode: number;
  data: BusinessFilterRow[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}
export type InitialFilterFormState = {
  search_query: string;
  industry: string;
  location: string;
  min_price: string;
  max_price: string;
  revenue: string;
  business_type: string;
  management_type: string;
  seller_type: string;
  start_date: string;
  end_date: string;
  sort_by?: SortValue;
  sort_order: "" | "asc" | "desc";
  limit: string;
  distance: string;
  isChattelSale: "" | "Yes" | "No";
};
