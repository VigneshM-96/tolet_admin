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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";

import type {
    Admin,
    AdminCreatePayload,
    AdminUpdatePayload,
    Role,
} from "@/common/admin.interface";

const ROLE_OPTIONS: { value: Role; label: string }[] = [
    { value: "superadmin", label: "Super Admin" },
    { value: "admin", label: "Admin" },
    { value: "manager", label: "Manager" },
];

const RoleSelect = ({
    value,
    onValueChange,
}: {
    value: Role;
    onValueChange: (value: Role) => void;
}) => (
    <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger>
            <SelectValue placeholder="Select role" />
        </SelectTrigger>
        <SelectContent>
            {ROLE_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                    {label}
                </SelectItem>
            ))}
        </SelectContent>
    </Select>
);

type AdminModalProps = {
    mode: "add" | "edit";
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaultValues?: Partial<Admin>;
    onSubmit: (data: AdminCreatePayload | AdminUpdatePayload) => void | Promise<void>;
};

export function AdminModal({
    mode,
    open,
    onOpenChange,
    defaultValues,
    onSubmit,
}: AdminModalProps) {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        role: "admin" as Role,
        password: "",
        is_active: true,
    });

    useEffect(() => {
        if (open) {
            setForm({
                name: defaultValues?.name || "",
                email: defaultValues?.email || "",
                phone: defaultValues?.phone || "",
                role: defaultValues?.role || "admin",
                password: "",
                is_active: defaultValues?.is_active ?? true,
            });
        }
    }, [open, defaultValues]);

    const updateField = <K extends keyof typeof form>(
        field: K,
        value: (typeof form)[K]
    ) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (mode === "add") {
            const payload: AdminCreatePayload = {
                name: form.name,
                email: form.email,
                phone: form.phone,
                role: form.role,
                password: form.password,
            };
            onSubmit(payload);
        } else {
            const payload: AdminUpdatePayload = {
                name: form.name || undefined,
                email: form.email || undefined,
                phone: form.phone || undefined,
                role: form.role,
                is_active: form.is_active,
            };
            onSubmit(payload);
        }

        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        {mode === "add" ? "Add New Admin" : "Edit Admin"}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "add"
                            ? "Create a new administrator account."
                            : "Update administrator details."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            value={form.name}
                            onChange={(e) => updateField("name", e.target.value)}
                            placeholder="Enter full name"
                            required
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={form.email}
                            onChange={(e) => updateField("email", e.target.value)}
                            placeholder="admin@example.com"
                            required={mode === "add"}
                            disabled={mode === "edit"}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                            id="phone"
                            type="tel"
                            value={form.phone}
                            onChange={(e) => updateField("phone", e.target.value)}
                            placeholder="+880 13XXXXXXXX"
                            required
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {mode === "add" && (
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => updateField("password", e.target.value)}
                                    placeholder="Enter strong password"
                                    required
                                />
                            </div>
                        )}

                        <div className="grid gap-2">
                            <Label>Role</Label>
                            <RoleSelect
                                value={form.role}
                                onValueChange={(value) => updateField("role", value)}
                            />
                        </div>

                        {mode === "edit" && (
                            <div className="grid gap-2">
                                <Label>Status</Label>
                                <Select
                                    value={form.is_active ? "active" : "inactive"}
                                    onValueChange={(v) => updateField("is_active", v === "active")}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            type="button"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">
                            {mode === "add" ? "Create Admin" : "Update Admin"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}