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
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import type { CreateIndustryPayload } from "@/common/industry.interface";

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
    const [form, setForm] = useState<CreateIndustryPayload>({
        industry_name: defaultValues?.industry_name || "",
        sub_industries: defaultValues?.sub_industries || [{ title: "" }],
    });

    useEffect(() => {
        if (open && defaultValues) {
            setForm({
                industry_name: defaultValues.industry_name || "",
                sub_industries:
                    Array.isArray(defaultValues.sub_industries) && defaultValues.sub_industries.length > 0
                        ? defaultValues.sub_industries.map((s) => ({ title: s.title ?? "" }))
                        : [{ title: "" }], 
            });
        } else if (open && !defaultValues) {
            setForm({
                industry_name: "",
                sub_industries: [{ title: "" }],
            });
        }
    }, [defaultValues, open]);

    const handleIndustryNameChange = (value: string) => {
        setForm((prev) => ({ ...prev, industry_name: value }));
    };

    const handleSubIndustryChange = (index: number, value: string) => {
        setForm((prev) => {
            const newSubs = [...prev.sub_industries];
            newSubs[index].title = value;
            return { ...prev, sub_industries: newSubs };
        });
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const cleanedData: CreateIndustryPayload = {
            industry_name: form.industry_name.trim(),
            sub_industries: form.sub_industries
                .map((s) => ({ title: s.title.trim() }))
                .filter((s) => s.title !== ""),
        };

        if (cleanedData.industry_name === "") {
            return;
        }

        await onSubmit(cleanedData);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        {mode === "add" ? "Add New Industry" : "Edit Industry"}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "add"
                            ? "Create a new industry category and add its sub-industries."
                            : "Update the industry name and manage its sub-industries."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid gap-2">
                        <Label htmlFor="industry_name">Industry Name</Label>
                        <Input
                            id="industry_name"
                            value={form.industry_name}
                            onChange={(e) => handleIndustryNameChange(e.target.value)}
                            placeholder="e.g., Professional & Business Services"
                            required
                        />
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label>Sub-Industries</Label>
                            <Button
                                type="button"
                                variant="default"
                                size="default"
                                onClick={addSubIndustry}
                                className="gap-2"
                            >
                                <Plus className="h-4 w-4" />
                                Add Sub-Industry
                            </Button>
                        </div>

                        {form.sub_industries.length === 0 && (
                            <p className="text-sm text-muted-foreground">No sub-industries added yet.</p>
                        )}

                        <div className="space-y-3">
                            {form.sub_industries.map((sub, index) => (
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
                                        disabled={form.sub_industries.length === 1}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <DialogFooter className="flex justify-end space-x-2 pt-4">
                        <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            {mode === "add" ? "Create Industry" : "Update Industry"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}