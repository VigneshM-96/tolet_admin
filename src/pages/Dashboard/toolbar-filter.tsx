import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface FilterOption {
    value: string
    label: string
}

interface FilterConfig {
    key: string
    label?: string
    value: string
    options: FilterOption[]
    onChange: (value: string) => void
}

interface ToolbarProps {
    search?: string
    onSearchChange?: (value: string) => void

    filters?: FilterConfig[]

    onAddNew?: () => void
    addButtonLabel?: string
    showAddButton?: boolean
}

export function Toolbar({
    search = "",
    onSearchChange,
    filters = [],
    onAddNew,
    addButtonLabel = "+ Add New",
    showAddButton = true,
}: ToolbarProps) {
    return (
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-end w-full">
                {onSearchChange && (
                    <Input
                        placeholder="Search..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full sm:w-fit py-6"
                    />
                )}
                {filters.map((filter) => (
                    <Select
                        key={filter.key}
                        value={filter.value || "__all__"} 
                        onValueChange={(val) => {
                            filter.onChange(val === "__all__" ? "" : val);
                        }}
                    >
                        <SelectTrigger className="w-full sm:w-40">
                            <SelectValue placeholder={filter.label ?? "Filter..."} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="__all__">All</SelectItem>
                            {filter.options.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ))}
                {showAddButton && onAddNew && (
                    <Button
                        className="bg-primary-100 hover:bg-primary-200 text-white py-6 w-full sm:w-auto"
                        onClick={onAddNew}
                    >
                        {addButtonLabel}
                    </Button>
                )}
            </div>
        </div>
    )
}
