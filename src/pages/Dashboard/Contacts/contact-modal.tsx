import type { UpdateContactUsPayload } from "@/common/contact.interface";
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
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";

type ContactUsModalProps = {
    mode: "edit";
    defaultValues?: Partial<UpdateContactUsPayload>;
    onSubmit: (data: UpdateContactUsPayload) => Promise<void>;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function ContactUsModal({
    mode,
    defaultValues,
    onSubmit,
    open,
    onOpenChange,
}: ContactUsModalProps) {
    const [form, setForm] = useState<UpdateContactUsPayload>({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        is_replied: false,
        reply_msg: "",
    });

    useEffect(() => {
        if (!open) return;

        setForm({
            first_name: defaultValues?.first_name ?? "",
            last_name: defaultValues?.last_name ?? "",
            email: defaultValues?.email ?? "",
            phone: defaultValues?.phone ?? "",
            subject: defaultValues?.subject ?? "",
            message: defaultValues?.message ?? "",
            is_replied: defaultValues?.is_replied ?? false,
            reply_msg: defaultValues?.reply_msg ?? "",
        });
    }, [open, defaultValues]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        await onSubmit({
            first_name: form.first_name?.trim(),
            last_name: form.last_name?.trim(),
            email: form.email?.trim(),
            phone: form.phone?.trim(),
            subject: form.subject?.trim(),
            message: form.message?.trim(),
            is_replied: !!form.is_replied,
            reply_msg: form.reply_msg ?? "",
        });

        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        {mode === "edit" ? "Edit Contact Message" : "Contact Message"}
                    </DialogTitle>
                    <DialogDescription>Update message details and reply status.</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>First Name</Label>
                            <Input
                                value={form.first_name ?? ""}
                                onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label>Last Name</Label>
                            <Input
                                value={form.last_name ?? ""}
                                onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label>Email</Label>
                            <Input
                                value={form.email ?? ""}
                                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label>Phone</Label>
                            <Input
                                value={form.phone ?? ""}
                                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                            />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label>Subject</Label>
                        <Input
                            value={form.subject ?? ""}
                            onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label>Message</Label>
                        <Textarea
                            rows={5}
                            value={form.message ?? ""}
                            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label>Reply Message</Label>
                        <Textarea
                            rows={4}
                            value={form.reply_msg ?? ""}
                            onChange={(e) => setForm((p) => ({ ...p, reply_msg: e.target.value }))}
                        />
                        <p className="text-xs text-muted-foreground">
                            If you set reply text, make sure is_replied=true in the Reply modal (recommended).
                        </p>
                    </div>

                    <DialogFooter className="flex justify-end gap-2 pt-4">
                        <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Update</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
