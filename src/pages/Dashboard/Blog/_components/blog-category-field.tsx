import { Check, ChevronsUpDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
   Command,
   CommandEmpty,
   CommandGroup,
   CommandInput,
   CommandItem,
   CommandList,
} from "@/components/ui/command";
import {
   Popover,
   PopoverContent,
   PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useGetBlogsCategoriesQuery } from "@/redux/store/endpoints/blogEndpoints";

type BlogCategoriesResponse = {
   success?: boolean;
   statusCode?: number;
   data?: string[];
};

type Props = {
   value?: string;
   onChange: (value: string) => void;
   placeholder?: string;
   disabled?: boolean;
};

function normalizeCategories(input: unknown): string[] {
   if (Array.isArray(input)) {
      return input
         .map((item) => (typeof item === "string" ? item.trim() : ""))
         .filter(Boolean);
   }

   if (
      input &&
      typeof input === "object" &&
      "data" in input &&
      Array.isArray((input as BlogCategoriesResponse).data)
   ) {
      return ((input as BlogCategoriesResponse).data ?? [])
         .map((item) => (typeof item === "string" ? item.trim() : ""))
         .filter(Boolean);
   }

   return [];
}

export default function BlogCategoryCombobox({
   value = "",
   onChange,
   placeholder = "Select or type category",
   disabled = false,
}: Props) {
   const [open, setOpen] = useState(false);
   const [search, setSearch] = useState(value);

   const { data, isLoading } = useGetBlogsCategoriesQuery();

   const options = useMemo(() => {
      const normalized = normalizeCategories(data);

      if (value.trim()) {
         normalized.push(value.trim());
      }

      return Array.from(new Set(normalized));
   }, [data, value]);

   useEffect(() => {
      setSearch(value);
   }, [value]);

   const trimmedSearch = search.trim();
   const normalizedSearch = trimmedSearch.toLowerCase();
   const normalizedValue = value.trim().toLowerCase();

   const filteredOptions = options.filter((item) =>
      item.toLowerCase().includes(normalizedSearch),
   );

   const hasExactMatch = options.some(
      (item) => item.toLowerCase() === normalizedSearch,
   );

   const handleSelect = (nextValue: string) => {
      const finalValue = nextValue.trim();
      onChange(finalValue);
      setSearch(finalValue);
      setOpen(false);
   };

   return (
      <div className="space-y-2">
         <div>
            <label className="text-sm font-medium text-slate-800">Category</label>
            <p className="mt-0.5 text-xs text-slate-500">
               Select an existing category or type a new one.
            </p>
         </div>

         <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
               <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  disabled={disabled}
                  className="h-11 w-full justify-between border-slate-300 bg-white px-4 font-normal text-slate-700 hover:bg-white"
               >
                  <span className={cn("truncate", !value && "text-slate-400")}>
                     {value || placeholder}
                  </span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
               </Button>
            </PopoverTrigger>

            <PopoverContent
               className="w-[var(--radix-popover-trigger-width)] p-0"
               align="start"
            >
               <Command shouldFilter={false}>
                  <CommandInput
                     placeholder="Type category..."
                     value={search}
                     onValueChange={(nextValue) => {
                        setSearch(nextValue);
                        onChange(nextValue);
                     }}
                  />

                  <CommandList>
                     {isLoading ? (
                        <CommandGroup heading="Categories">
                           <div className="px-3 py-2 text-sm text-slate-500">
                              Loading...
                           </div>
                        </CommandGroup>
                     ) : (
                        <>
                           <CommandGroup heading="Categories">
                              {trimmedSearch && !hasExactMatch ? (
                                 <CommandItem
                                    value={`create-${trimmedSearch}`}
                                    onSelect={() => handleSelect(trimmedSearch)}
                                 >
                                    <Check className="mr-2 h-4 w-4 opacity-0" />
                                    Create category: {trimmedSearch}
                                 </CommandItem>
                              ) : null}

                              {filteredOptions.map((category) => {
                                 const isSelected =
                                    category.toLowerCase() === normalizedValue;

                                 return (
                                    <CommandItem
                                       key={category}
                                       value={category}
                                       onSelect={() => handleSelect(category)}
                                    >
                                       <Check
                                          className={cn(
                                             "mr-2 h-4 w-4",
                                             isSelected ? "opacity-100" : "opacity-0",
                                          )}
                                       />
                                       {category}
                                    </CommandItem>
                                 );
                              })}
                           </CommandGroup>

                           {!trimmedSearch && filteredOptions.length === 0 ? (
                              <CommandEmpty>No category found.</CommandEmpty>
                           ) : null}
                        </>
                     )}
                  </CommandList>
               </Command>
            </PopoverContent>
         </Popover>
      </div>
   );
}