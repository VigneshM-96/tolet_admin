import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown, X } from "lucide-react";
import React, { useMemo, useState } from "react";
export interface SubIndustry {
    id: string;
    industry_id: string;
    title: string;
    created_at: string;
    updated_at: string;
}

export interface Industry {
    id: string;
    industry_name: string;
    sub_industries: SubIndustry[];
    created_at: string;
    updated_at: string;
}
interface MultiIndustrySelectProps {
    value?: string[];
    onChange: (value: string[]) => void;
    industries?: Industry[];
    isLoading?: boolean;
    placeholder?: string;
    label?: string;
    className?: string;
    error?: string;
}

const MAX_SELECTIONS = 3;

export const MultiIndustrySelect: React.FC<MultiIndustrySelectProps> = ({
    value = [],
    onChange,
    industries = [],
    isLoading = false,
    placeholder = "Select up to 3 industries...",
    label,
    className,
    error,
}) => {
    const [open, setOpen] = useState(false);

    const selectedItems = useMemo(() => {
        const map = new Map<string, { title: string; parent: string }>();
        for (const industry of industries) {
            for (const sub of industry.sub_industries) {
                if (value.includes(sub.id)) {
                    map.set(sub.id, { title: sub.title, parent: industry.industry_name });
                }
            }
        }
        return map;
    }, [value, industries]);

    const isMaxReached = value.length >= MAX_SELECTIONS;

    const handleToggle = (id: string) => {
        if (value.includes(id)) {
            onChange(value.filter(v => v !== id));
        } else if (value.length < MAX_SELECTIONS) {
            onChange([...value, id]);
        }
    };

    const handleRemove = (id: string) => (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange(value.filter((v) => v !== id));
    };

    if (isLoading) {
        return (
            <div className={cn("space-y-2", className)}>
                {label && <Label>{label}</Label>}
                <div className="h-10 w-full rounded-md border border-input bg-transparent animate-pulse" />
            </div>
        );
    }

    return (
        <div className={cn("space-y-2", className)}>
            {label && <Label>{label}</Label>}

            <Popover open={open} onOpenChange={setOpen} modal>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className={cn("w-full justify-between h-10 font-normal", error && "border-red-500")}
                    >
                        <span className={cn("truncate", value.length === 0 && "text-muted-foreground")}>
                            {value.length === 0
                                ? placeholder
                                : value.length === 1
                                    ? "1 industry selected"
                                    : `${value.length} industries selected`}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-60" />
                    </Button>
                </PopoverTrigger>

                <PopoverContent
                    className="w-full p-0"
                    align="start"
                    side="bottom"
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                    onInteractOutside={(e) => {
                        e.preventDefault();
                    }}
                >
                    <Command>
                        <CommandInput placeholder="Search industries..." />
                        <CommandList>
                            <CommandEmpty>No results found.</CommandEmpty>

                            {industries.map((industry) => (
                                <CommandGroup key={industry.id} heading={industry.industry_name}>
                                    {industry.sub_industries.map((sub) => {
                                        const id = String(sub.id);
                                        const isSelected = value.includes(id);
                                        const isDisabled = !isSelected && isMaxReached;

                                        return (
                                            <CommandItem
                                                key={id}
                                                value={id}
                                                disabled={isDisabled}
                                                className={cn(isDisabled && "opacity-50")}
                                                onMouseDown={(e) => e.preventDefault()}
                                                onSelect={() => handleToggle(id)}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        isSelected ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                {sub.title}
                                            </CommandItem>
                                        );
                                    })}
                                </CommandGroup>
                            ))}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>


            {value.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {Array.from(selectedItems.entries()).map(([id, item]) => (
                        <Badge key={id} variant="secondary" className="pr-1">
                            <span className="text-xs">{item.title}</span>
                            <button
                                type="button"
                                onClick={handleRemove(id)}
                                className="ml-1.5 hover:bg-muted rounded-sm p-0.5"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}

            <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                    {value.length}/{MAX_SELECTIONS} selected
                </span>
                {error && <span className="text-red-500">{error}</span>}
            </div>
        </div>
    );
};