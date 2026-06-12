import type { USER_STATUS } from "@/common/user.interface";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type AllowedStatus = USER_STATUS | "all";

type Props = {
   value: AllowedStatus;
   onValueChange: (value: AllowedStatus) => void;
};

const options: { value: AllowedStatus; label: string }[] = [
   { value: "all", label: "All Status" },
   { value: "active", label: "Active" },
   { value: "inactive", label: "Inactive" },
   { value: "new", label: "New" },
   { value: "dormant", label: "Dormant" },
];

export const UserStatusFilterDropdown = ({ value, onValueChange }: Props) => {
   return (
      <Select value={value} onValueChange={(v) => onValueChange(v as AllowedStatus)}>
         <SelectTrigger className="w-full sm:w-[130px]">
            <SelectValue placeholder="Filter by status" />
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
