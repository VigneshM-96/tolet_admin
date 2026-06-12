export const MANAGEMENT_TYPES = [
  "Fully Managed",
  "Semi-Managed",
  "Owner Operated",
] as const;

export const BUSINESS_TYPES = [
  "Business Sale",
  "Franchise Resale",
  "Franchise Greenfield / New",
] as const;

export const SELLER_TYPES = [
  "private-seller",
  "business-brokers",
] as const;

export const CHATTELSALE = ["Yes", "No"] as const;

export type SortValue =
  | "date_new_old"
  | "date_old_new"
  | "price_high_low"
  | "price_low_high"
  | "revenue_high_low"
  | "revenue_low_high";

export const SORT_OPTIONS: { label: string; value: SortValue }[] = [
  { label: "Date (New - Old)", value: "date_new_old" },
  { label: "Date (Old - New)", value: "date_old_new" },
  { label: "Investment (High - Low)", value: "price_high_low" },
  { label: "Investment (Low - High)", value: "price_low_high" },
  { label: "Revenue (High - Low)", value: "revenue_high_low" },
  { label: "Revenue (Low - High)", value: "revenue_low_high" },
];