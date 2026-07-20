import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from "@/components/ui/select";

type ListingStatusFilterDropdownProps = {
   value: string;
   onValueChange: (value: string) => void;
};

const listingStatusOptions: { value: string; label: string }[] = [
   { value: "all", label: "All Listings" },
   { value: "active", label: "Active" },
   { value: "sold", label: "Sold" },
   { value: "not-sold", label: "Not Sold" },
   { value: "not-to-answer", label: "Not to Answer" },
];

export const ListingStatusFilterDropdown = ({
   value,
   onValueChange,
}: ListingStatusFilterDropdownProps) => {
   return (
      <Select value={value} onValueChange={onValueChange}>
         <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Listing Status" />
         </SelectTrigger>

         <SelectContent>
            {listingStatusOptions.map((option) => (
               <SelectItem key={option.value} value={option.value}>
                  {option.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
};
