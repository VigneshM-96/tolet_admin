import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from "@/components/ui/select";

type RoleFilterDropdownProps = {
   value: string;
   onValueChange: (value: string) => void;
};

const roleOptions: { value: string; label: string }[] = [
   { value: "all", label: "All Roles" },
   { value: "superadmin", label: "Super Admin" },
   { value: "admin", label: "Admin" },
   { value: "manager", label: "Manager" },
];

export const RoleFilterDropdown = ({
   value,
   onValueChange,
}: RoleFilterDropdownProps) => {
   return (
      <Select value={value} onValueChange={onValueChange}>
         <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by role" />
         </SelectTrigger>
         <SelectContent>
            {roleOptions.map((option) => (
               <SelectItem key={option.value} value={option.value}>
                  {option.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
};