import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import type { SearchFilters } from "./filter-types";

type FilterTestButtonProps = {
   filters: Partial<SearchFilters>;
   baseUrl?: string;
   className?: string;
};

const appendArrayParams = (
   params: URLSearchParams,
   key: string,
   values?: string[]
) => {
   if (!values?.length) return;

   values
      .map((value) => value.trim())
      .filter(Boolean)
      .forEach((value) => {
         params.append(key, value);
      });
};

const appendPrimitiveParam = (
   params: URLSearchParams,
   key: string,
   value: string | number | boolean | null | undefined
) => {
   if (value === undefined || value === null || value === "") return;
   params.set(key, String(value));
};

export const buildBrowseTestUrl = (
   filters: Partial<SearchFilters>,
   baseUrl = "https://exity.com.au/browse"
) => {
   const params = new URLSearchParams();

   appendPrimitiveParam(params, "search_query", filters.search_query);
   appendPrimitiveParam(params, "location", filters.location);
   appendPrimitiveParam(params, "revenue", filters.revenue);
   appendPrimitiveParam(params, "sort_by", filters.sort_by);
   appendPrimitiveParam(params, "min_price", filters.min_price);
   appendPrimitiveParam(params, "max_price", filters.max_price);
   appendPrimitiveParam(params, "start_date", filters.start_date);
   appendPrimitiveParam(params, "end_date", filters.end_date);
   appendPrimitiveParam(params, "limit", filters.limit);
   appendPrimitiveParam(params, "distance", filters.distance);

   if (typeof filters.isChattelSale === "boolean") {
      appendPrimitiveParam(params, "isChattelSale", filters.isChattelSale);
   }

   appendArrayParams(params, "industry", filters.industry);
   appendArrayParams(params, "business_type", filters.business_type);
   appendArrayParams(params, "management_type", filters.management_type);
   appendArrayParams(params, "seller_type", filters.seller_type);

   const query = params.toString();
   return query ? `${baseUrl}?${query}` : baseUrl;
};

const FilterTestButton = ({
   filters,
   baseUrl = "https://exity.com.au/browse",
   className,
}: FilterTestButtonProps) => {
   const handleTest = () => {
      const url = buildBrowseTestUrl(filters, baseUrl);
      window.open(url, "_blank", "noopener,noreferrer");
   };

   return (
      <Button
         type="button"
         variant="outline"
         onClick={handleTest}
         className={className}
      >
         <ExternalLink className="mr-2 h-4 w-4" />
         Test Filters
      </Button>
   );
};

export default FilterTestButton;