import type { USER_TYPE } from "@/common/user.interface";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Allowed = USER_TYPE | "all";

type Props = {
   value: Allowed;
   onValueChange: (value: Allowed) => void;
};

const options: { value: Allowed; label: string }[] = [
   { value: "all", label: "All Users" },
   { value: "private-seller", label: "Private Seller" },
   { value: "business-brokers", label: "Business Brokers" },
   { value: "buying-business", label: "Buying Business" },
];

export const UserTypeFilterDropdown = ({ value, onValueChange }: Props) => {
   return (
      <Select value={value} onValueChange={(v) => onValueChange(v as Allowed)}>
         <SelectTrigger className="w-full sm:w-[150px]">
            <SelectValue placeholder="Filter by user type" />
         </SelectTrigger>
         <SelectContent>
            {options.map((o) => (
               <SelectItem key={o.value} value={o.value}>
                  {o.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
};
