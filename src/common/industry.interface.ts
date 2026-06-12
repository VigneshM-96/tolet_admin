type ISODateTime = string;

interface SubIndustry {
  id: string;
  industry_id: string;
  title: string;
  created_at: ISODateTime;
  updated_at: ISODateTime;
}

export interface IndustryResponse {
  id: string;
  industry_name: string;
  sub_industries: SubIndustry[];
  created_at: ISODateTime;
  totalAssignedListings: number;
  updated_at: ISODateTime;
}

export interface CreateSubIndustry {
  title: string;
}

export interface CreateIndustryPayload {
  industry_name: string;
  sub_industries: CreateSubIndustry[];
}

export type DeleteIndustryData = {
  sub_industry_id: string;
  updated_listings_count: number;
};
export type DeleteSubIndustryData = {
  sub_industry_id: string;
  sub_industries?: string;
  updated_listings_count: number;
};
