import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useEffect, useMemo, useState } from "react";
import type { SortValue } from "./filter-options";
import FilterTestButton from "./filter-test-button";
import {
    FormInput,
    FormTextarea,
    InitialFiltersFields,
    type InitialFilterFormState,
} from "./business-filter-fields";
import type { SearchFilters, SeoLandingConfig } from "./filter-types";

type BusinessFilterModalProps = {
    mode?: "add" | "edit";
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaultValues?: Partial<SeoLandingConfig>;
    onSubmit: (data: SeoLandingConfig) => void | Promise<void>;
};

type SeoLandingFormState = {
    category: string;
    location: string;
    subLocation: string;
    metaTitle: string;
    metaDescription: string;
    heading: string;
    intro: string;
    initialFilters: InitialFilterFormState;
};

const splitCommaValues = (value: string): string[] | undefined => {
    const items = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

    return items.length ? items : undefined;
};

const parseNumberOrUndefined = (value: string): number | undefined => {
    if (!value.trim()) return undefined;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
};

const parseSingleValueArray = (value: string): string[] | undefined =>
    value.trim() ? [value.trim()] : undefined;

const parseChattelSale = (
    value: "" | "Yes" | "No"
): boolean | null | undefined => {
    if (!value) return undefined;
    return value === "Yes";
};

const createInitialState = (
    defaultValues?: Partial<SeoLandingConfig>
): SeoLandingFormState => ({
    category: defaultValues?.category || "",
    location: defaultValues?.location || "",
    subLocation: defaultValues?.subLocation || "",
    metaTitle: defaultValues?.metaTitle || "",
    metaDescription: defaultValues?.metaDescription || "",
    heading: defaultValues?.heading || "",
    intro: defaultValues?.intro || "",
    initialFilters: {
        search_query: defaultValues?.initialFilters?.search_query || "",
        industry: defaultValues?.initialFilters?.industry?.join(", ") || "",
        location: defaultValues?.initialFilters?.location || "",
        min_price:
            defaultValues?.initialFilters?.min_price != null
                ? String(defaultValues.initialFilters.min_price)
                : "",
        max_price:
            defaultValues?.initialFilters?.max_price != null
                ? String(defaultValues.initialFilters.max_price)
                : "",
        revenue: defaultValues?.initialFilters?.revenue || "",
        business_type: defaultValues?.initialFilters?.business_type?.[0] || "",
        management_type:
            defaultValues?.initialFilters?.management_type?.[0] || "",
        seller_type: defaultValues?.initialFilters?.seller_type?.[0] || "",
        start_date: defaultValues?.initialFilters?.start_date || "",
        end_date: defaultValues?.initialFilters?.end_date || "",
        sort_by:
            (defaultValues?.initialFilters?.sort_by as SortValue | undefined) || "",
        limit:
            defaultValues?.initialFilters?.limit != null
                ? String(defaultValues.initialFilters.limit)
                : "",
        distance:
            defaultValues?.initialFilters?.distance != null
                ? String(defaultValues.initialFilters.distance)
                : "",
        isChattelSale:
            defaultValues?.initialFilters?.isChattelSale == null
                ? ""
                : defaultValues.initialFilters.isChattelSale
                    ? "Yes"
                    : "No",
    },
});

const buildInitialFiltersPayload = (
    filters: InitialFilterFormState
): Partial<SearchFilters> => ({
    search_query: filters.search_query.trim() || undefined,
    industry: splitCommaValues(filters.industry),
    location: filters.location.trim() || undefined,
    min_price: parseNumberOrUndefined(filters.min_price),
    max_price: parseNumberOrUndefined(filters.max_price),
    revenue: filters.revenue.trim() || undefined,
    business_type: parseSingleValueArray(filters.business_type),
    management_type: parseSingleValueArray(filters.management_type),
    seller_type: parseSingleValueArray(filters.seller_type),
    start_date: filters.start_date || undefined,
    end_date: filters.end_date || undefined,
    sort_by: filters.sort_by || undefined,
    limit: parseNumberOrUndefined(filters.limit),
    distance: parseNumberOrUndefined(filters.distance),
    isChattelSale: parseChattelSale(filters.isChattelSale),
});

export function BusinessFilterModal({
    mode = "add",
    open,
    onOpenChange,
    defaultValues,
    onSubmit,
}: BusinessFilterModalProps) {
    
    const [form, setForm] = useState<SeoLandingFormState>(
        createInitialState(defaultValues)
    );

    useEffect(() => {
        if (open) {
            setForm(createInitialState(defaultValues));
        }
    }, [open, defaultValues]);

    const updateField = <
        K extends keyof Omit<SeoLandingFormState, "initialFilters">
    >(
        field: K,
        value: SeoLandingFormState[K]
    ) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const updateInitialFilter = <K extends keyof InitialFilterFormState>(
        field: K,
        value: InitialFilterFormState[K]
    ) => {
        setForm((prev) => ({
            ...prev,
            initialFilters: {
                ...prev.initialFilters,
                [field]: value,
            },
        }));
    };

    const selectedFilters = useMemo(
        () => buildInitialFiltersPayload(form.initialFilters),
        [form.initialFilters]
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const payload: SeoLandingConfig = {
            category: form.category.trim(),
            location: form.location.trim() || undefined,
            subLocation: form.subLocation.trim() || undefined,
            metaTitle: form.metaTitle.trim(),
            metaDescription: form.metaDescription.trim(),
            heading: form.heading.trim(),
            intro: form.intro.trim(),
            initialFilters: selectedFilters,
        };

        await onSubmit(payload);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        {mode === "add"
                            ? "Add SEO Business Filter"
                            : "Edit SEO Business Filter"}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "add"
                            ? "Create a new SEO landing business filter configuration."
                            : "Update the SEO landing business filter configuration."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto h-[70dvh] p-3">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormInput
                            id="category"
                            label="Category"
                            value={form.category}
                            onChange={(v) => updateField("category", v)}
                            placeholder="e.g. cafes-for-sale"
                            required
                        />
                        <FormInput
                            id="location"
                            label="Location"
                            value={form.location}
                            onChange={(v) => updateField("location", v)}
                            placeholder="e.g. melbourne"
                        />
                    </div>

                    <FormInput
                        id="subLocation"
                        label="Sub Location"
                        value={form.subLocation}
                        onChange={(v) => updateField("subLocation", v)}
                        placeholder="e.g. eastern-suburbs"
                    />

                    <FormInput
                        id="metaTitle"
                        label="Meta Title"
                        value={form.metaTitle}
                        onChange={(v) => updateField("metaTitle", v)}
                        placeholder="Enter SEO meta title"
                        required
                    />

                    <FormTextarea
                        id="metaDescription"
                        label="Meta Description"
                        value={form.metaDescription}
                        onChange={(v) => updateField("metaDescription", v)}
                        placeholder="Enter SEO meta description"
                        required
                        rows={3}
                    />

                    <FormInput
                        id="heading"
                        label="Heading"
                        value={form.heading}
                        onChange={(v) => updateField("heading", v)}
                        placeholder="Enter page heading"
                        required
                    />

                    <FormTextarea
                        id="intro"
                        label="Intro"
                        value={form.intro}
                        onChange={(v) => updateField("intro", v)}
                        placeholder="Enter landing page intro"
                        required
                        rows={5}
                    />

                    <InitialFiltersFields
                        value={form.initialFilters}
                        onChange={updateInitialFilter}
                    />

                    <DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                        <FilterTestButton filters={selectedFilters} />

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() => onOpenChange(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">
                                {mode === "add" ? "Create Filter" : "Update Filter"}
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}