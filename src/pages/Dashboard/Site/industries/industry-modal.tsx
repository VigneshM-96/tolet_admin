import type { CreateIndustryPayload } from "@/common/industry.interface";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Info, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type IndustryModalProps = {
    mode: "add" | "edit";
    defaultValues?: Partial<CreateIndustryPayload>;
    onSubmit: (data: CreateIndustryPayload) => Promise<void>;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function IndustryModal({
    mode,
    defaultValues,
    onSubmit,
    open,
    onOpenChange,
}: IndustryModalProps) {
    const initialExistingCount = useMemo(() => {
        if (mode !== "edit") return 0;
        if (!defaultValues?.sub_industries) return 0;
        return defaultValues.sub_industries.length;
    }, [defaultValues?.sub_industries, mode]);

    const [existingCount, setExistingCount] = useState(initialExistingCount);

    const [form, setForm] = useState<CreateIndustryPayload>({
        industry_name: defaultValues?.industry_name || "",
        sub_industries: defaultValues?.sub_industries || [{ title: "" }],
    });

    const [errors, setErrors] = useState<{ industry_name?: string; sub_industries?: string }>({});

    useEffect(() => {
        if (!open) return;

        if (mode === "edit" && defaultValues) {
            const subs =
                Array.isArray(defaultValues.sub_industries) && defaultValues.sub_industries.length > 0
                    ? defaultValues.sub_industries.map((s) => ({ title: s.title ?? "" }))
                    : [{ title: "" }];

            setForm({
                industry_name: defaultValues.industry_name || "",
                sub_industries: subs,
            });

            setExistingCount(subs.length);
            setErrors({});
            return;
        }

        setForm({
            industry_name: "",
            sub_industries: [{ title: "" }],
        });
        setExistingCount(0);
        setErrors({});
    }, [open, defaultValues, mode]);

    const handleIndustryNameChange = (value: string) => {
        setForm((prev) => ({ ...prev, industry_name: value }));
        if (errors.industry_name) setErrors((e) => ({ ...e, industry_name: undefined }));
    };

    const handleSubIndustryChange = (index: number, value: string) => {
        setForm((prev) => {
            const next = [...prev.sub_industries];
            next[index] = { ...next[index], title: value };
            return { ...prev, sub_industries: next };
        });
        if (errors.sub_industries) setErrors((e) => ({ ...e, sub_industries: undefined }));
    };

    const addSubIndustry = () => {
        setForm((prev) => ({
            ...prev,
            sub_industries: [...prev.sub_industries, { title: "" }],
        }));
    };

    const removeSubIndustry = (index: number) => {
        setForm((prev) => ({
            ...prev,
            sub_industries: prev.sub_industries.filter((_, i) => i !== index),
        }));
    };

    const validate = () => {
        const nextErrors: { industry_name?: string; sub_industries?: string } = {};

        const name = form.industry_name.trim();
        if (!name) nextErrors.industry_name = "Industry name is required.";

        if (mode === "edit" && existingCount > 0) {
            const existing = form.sub_industries.slice(0, existingCount);
            const hasEmptyExisting = existing.some((s) => !s.title?.trim());
            if (hasEmptyExisting) nextErrors.sub_industries = "Existing sub-industries cannot be empty.";
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        const cleanedData: CreateIndustryPayload = {
            industry_name: form.industry_name.trim(),
            sub_industries: form.sub_industries
                .map((s) => ({ title: (s.title ?? "").trim() }))
                .filter((s) => s.title !== ""),
        };

        await onSubmit(cleanedData);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden flex flex-col rounded-2xl">
                <DialogHeader className="shrink-0">
                    <DialogTitle className="text-xl font-semibold">
                        {mode === "add" ? "Add New Industry" : "Edit Industry"}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "add"
                            ? "Create a new industry category and add its sub-industries."
                            : "Update the industry name and manage its sub-industries."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                    <div className="flex-1 overflow-y-auto pr-1 space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="industry_name">Industry Name</Label>
                            <Input
                                id="industry_name"
                                value={form.industry_name}
                                onChange={(e) => handleIndustryNameChange(e.target.value)}
                                placeholder="e.g., Professional & Business Services"
                            />
                            {errors.industry_name && <p className="text-sm text-red-500">{errors.industry_name}</p>}
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1">
                                    <Label>Sub-Industries</Label>
                                    {mode === "edit" && existingCount > 0 && (
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Info className="h-3.5 w-3.5" />
                                            <span>Delete existing ones from the Sub-Industries manager.</span>
                                        </div>
                                    )}
                                </div>

                                <Button type="button" size="sm" onClick={addSubIndustry} className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Add
                                </Button>
                            </div>

                            {errors.sub_industries && <p className="text-sm text-red-500">{errors.sub_industries}</p>}

                            <div className="space-y-3">
                                {form.sub_industries.map((sub, index) => {
                                    const isExisting = mode === "edit" && index < existingCount;

                                    return (
                                        <div key={index} className="flex gap-3 items-center">
                                            <Input
                                                value={sub.title}
                                                onChange={(e) => handleSubIndustryChange(index, e.target.value)}
                                                placeholder="e.g., Accounting & Bookkeeping"
                                                className="flex-1"
                                            />
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                onClick={() => removeSubIndustry(index)}
                                                disabled={isExisting || form.sub_industries.length === 1}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="shrink-0 pt-4">
                        <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">{mode === "add" ? "Create Industry" : "Update Industry"}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
