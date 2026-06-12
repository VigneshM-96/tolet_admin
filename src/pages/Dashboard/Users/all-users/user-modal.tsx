import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useState } from "react"

export type UserCreate = {
    email: string
    password: string
    name: string
    role: "superadmin" | "user"
    phone: string
}

type UserModalProps = {
    mode: "add" | "edit"
    triggerLabel?: string
    defaultValues?: Partial<UserCreate>
    onSubmit: (data: UserCreate) => void
}

export function UserModal({
    mode,
    triggerLabel,
    defaultValues,
    onSubmit,
}: UserModalProps) {
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState<UserCreate>({
        name: defaultValues?.name || "",
        email: defaultValues?.email || "",
        password: defaultValues?.password || "",
        role: (defaultValues?.role as UserCreate["role"]) || "user",
        phone: defaultValues?.phone || "",
    })

    const handleChange = (field: keyof UserCreate, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onSubmit(form)
        setOpen(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>{triggerLabel || (mode === "add" ? "Add User" : "Edit User")}</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        {mode === "add" ? "Add New User" : "Update User"}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "add"
                            ? "Fill out the form below to create a new user."
                            : "Update the user details and save changes."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div className="grid gap-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            value={form.name}
                            onChange={(e) => handleChange("name", e.target.value)}
                            placeholder="Enter full name"
                            required
                        />
                    </div>

                    {/* Email */}
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={form.email}
                            onChange={(e) => handleChange("email", e.target.value)}
                            placeholder="user@example.com"
                            required
                        />
                    </div>

                    {/* Phone */}
                    <div className="grid gap-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                            id="phone"
                            type="tel"
                            value={form.phone}
                            onChange={(e) => handleChange("phone", e.target.value)}
                            placeholder="+82 XXX-XXXX-XXX"
                            required
                        />
                    </div>

                    <div className="grid gap-2 grid-cols-2">
                        {/* Password */}
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={form.password}
                                onChange={(e) => handleChange("password", e.target.value)}
                                placeholder="Enter password"
                                required={mode === "add"} // only required for new user
                            />
                        </div>

                        {/* Role */}
                        <div className="grid gap-2">
                            <Label htmlFor="role">Role</Label>
                            <Select
                                value={form.role}
                                onValueChange={(value) => handleChange("role", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="superadmin">Super Admin</SelectItem>
                                    <SelectItem value="user">User</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="flex justify-end space-x-2 pt-4">
                        <Button variant="outline" type="button" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            {mode === "add" ? "Save User" : "Update User"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
