import type { Status } from "@/common/listing.interface";
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from "@/components/ui/select";


type StatusFilterDropdownProps = {
   value: Status;
   onValueChange: (value: Status) => void;
};

const statusOptions: { value: Status; label: string }[] = [
   { value: "all", label: "All Status" },
   { value: "pending", label: "Pending" },
   { value: "approved", label: "Approved" },
   { value: "rejected", label: "Rejected" },
   { value: "featured", label: "Featured" },
   { value: "suspended", label: "Suspended" },
];

export const StatusFilterDropdown = ({
   value,
   onValueChange,
}: StatusFilterDropdownProps) => {
   return (
      <Select value={value} onValueChange={onValueChange}>
         <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by status" />
         </SelectTrigger>
         <SelectContent>
            {statusOptions.map((option) => (
               <SelectItem key={option.value} value={option.value}>
                  {option.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
};