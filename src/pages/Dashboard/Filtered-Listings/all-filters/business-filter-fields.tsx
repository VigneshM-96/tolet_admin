import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from "@/components/ui/select";
import {
   BUSINESS_TYPES,
   CHATTELSALE,
   MANAGEMENT_TYPES,
   SELLER_TYPES,
   SORT_OPTIONS,
   type SortValue,
} from "./filter-options";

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
   sort_by: "" | SortValue;
   limit: string;
   distance: string;
   isChattelSale: "" | "Yes" | "No";
};

type FieldProps = {
   id: string;
   label: string;
   value: string;
   onChange: (value: string) => void;
   placeholder?: string;
   type?: React.HTMLInputTypeAttribute;
   required?: boolean;
};

export const FormInput = ({
   id,
   label,
   value,
   onChange,
   placeholder,
   type = "text",
   required,
}: FieldProps) => (
   <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
         id={id}
         type={type}
         value={value}
         onChange={(e) => onChange(e.target.value)}
         placeholder={placeholder}
         required={required}
      />
   </div>
);

type TextareaFieldProps = Omit<FieldProps, "type"> & {
   rows?: number;
};

export const FormTextarea = ({
   id,
   label,
   value,
   onChange,
   placeholder,
   required,
   rows = 4,
}: TextareaFieldProps) => (
   <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
         id={id}
         value={value}
         onChange={(e) => onChange(e.target.value)}
         placeholder={placeholder}
         required={required}
         rows={rows}
      />
   </div>
);

type SingleSelectFieldProps = {
   id: string;
   label: string;
   value: string;
   placeholder?: string;
   options: readonly string[];
   onChange: (value: string) => void;
};

export const SingleSelectField = ({
   id,
   label,
   value,
   placeholder,
   options,
   onChange,
}: SingleSelectFieldProps) => (
   <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
         value={value || "__all__"}
         onValueChange={(v) => onChange(v === "__all__" ? "" : v)}
      >
         <SelectTrigger id={id}>
            <SelectValue
               placeholder={placeholder || `Select ${label.toLowerCase()}`}
            />
         </SelectTrigger>
         <SelectContent>
            <SelectItem value="__all__">All</SelectItem>
            {options.map((option) => (
               <SelectItem key={option} value={option}>
                  {option}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   </div>
);

type SortSelectFieldProps = {
   value: "" | SortValue;
   onChange: (value: "" | SortValue) => void;
};

const SortSelectField = ({ value, onChange }: SortSelectFieldProps) => (
   <div className="grid gap-2">
      <Label htmlFor="sort_by">Sort By</Label>
      <Select
         value={value || "__all__"}
         onValueChange={(v) => onChange(v === "__all__" ? "" : (v as SortValue))}
      >
         <SelectTrigger id="sort_by">
            <SelectValue placeholder="Select sort option" />
         </SelectTrigger>
         <SelectContent>
            <SelectItem value="__all__">Default</SelectItem>
            {SORT_OPTIONS.map((option) => (
               <SelectItem key={option.value} value={option.value}>
                  {option.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   </div>
);

type InitialFiltersFieldsProps = {
   value: InitialFilterFormState;
   onChange: <K extends keyof InitialFilterFormState>(
      field: K,
      fieldValue: InitialFilterFormState[K]
   ) => void;
};

export const InitialFiltersFields = ({
   value,
   onChange,
}: InitialFiltersFieldsProps) => {
   return (
      <div className="space-y-4 rounded-lg border p-4">
         <div>
            <h3 className="text-sm font-semibold">Initial Filters</h3>
            <p className="text-sm text-muted-foreground">
               Filter setup for this SEO landing page.
            </p>
         </div>

         <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
               id="search_query"
               label="Search Query"
               value={value.search_query}
               onChange={(v) => onChange("search_query", v)}
               placeholder="e.g. cafe"
            />
            <FormInput
               id="filters_location"
               label="Filter Location"
               value={value.location}
               onChange={(v) => onChange("location", v)}
               placeholder="e.g. Melbourne"
            />
         </div>

         <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
               id="industry"
               label="Industry"
               value={value.industry}
               onChange={(v) => onChange("industry", v)}
               placeholder="Comma separated industries"
            />
            <FormInput
               id="revenue"
               label="Revenue"
               value={value.revenue}
               onChange={(v) => onChange("revenue", v)}
               placeholder="e.g. 500k-1m"
            />
         </div>

         <div className="grid gap-4 sm:grid-cols-2">
            <SingleSelectField
               id="business_type"
               label="Business Type"
               value={value.business_type}
               options={BUSINESS_TYPES}
               onChange={(v) => onChange("business_type", v)}
            />
            <SingleSelectField
               id="management_type"
               label="Management Type"
               value={value.management_type}
               options={MANAGEMENT_TYPES}
               onChange={(v) => onChange("management_type", v)}
            />
         </div>

         <div className="grid gap-4 sm:grid-cols-2">
            <SingleSelectField
               id="seller_type"
               label="Seller Type"
               value={value.seller_type}
               options={SELLER_TYPES}
               onChange={(v) => onChange("seller_type", v)}
            />
            <SingleSelectField
               id="isChattelSale"
               label="Chattel Sale"
               value={value.isChattelSale}
               options={CHATTELSALE}
               onChange={(v) => onChange("isChattelSale", v as "" | "Yes" | "No")}
            />
         </div>

         <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
               id="min_price"
               label="Min Price"
               type="number"
               value={value.min_price}
               onChange={(v) => onChange("min_price", v)}
               placeholder="0"
            />
            <FormInput
               id="max_price"
               label="Max Price"
               type="number"
               value={value.max_price}
               onChange={(v) => onChange("max_price", v)}
               placeholder="1000000"
            />
         </div>

         <div className="grid gap-4 sm:grid-cols-3">
            <SortSelectField
               value={value.sort_by}
               onChange={(v) => onChange("sort_by", v)}
            />
            <FormInput
               id="limit"
               label="Limit"
               type="number"
               value={value.limit}
               onChange={(v) => onChange("limit", v)}
               placeholder="12"
            />
            <FormInput
               id="distance"
               label="Distance"
               type="number"
               value={value.distance}
               onChange={(v) => onChange("distance", v)}
               placeholder="5"
            />
         </div>
      </div>
   );
};