import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

export interface DeleteModalProps {
    trigger?: React.ReactNode
    title?: string
    description?: string
    onDelete: () => void | Promise<void>
    loading?: boolean
    open?: boolean
    onOpenChange?: (open: boolean) => void
}

export const DeleteModal: React.FC<DeleteModalProps> = ({
    trigger,
    title = "Confirm Deletion",
    description = "This action cannot be undone.",
    onDelete,
    loading = false,
    open,
    onOpenChange,
}) => {
    const [internalOpen, setInternalOpen] = React.useState(false)
    const isControlled = open !== undefined
    const modalOpen = isControlled ? open : internalOpen
    const setModalOpen = isControlled ? onOpenChange! : setInternalOpen

    return (
        <DialogPrimitive.Root open={modalOpen} onOpenChange={setModalOpen}>
            {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}

            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50 z-50" />
                <DialogPrimitive.Content className="fixed top-[50%] left-[50%] z-50 max-w-lg w-full p-6 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-lg focus:outline-none">
                    <div className="flex flex-col gap-2">
                        <AlertTriangle className="h-6 w-6 text-red-600" />
                        <h2 className="text-lg font-semibold">{title}</h2>
                        <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                    <div className="mt-4 flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setModalOpen(false)} disabled={loading}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={onDelete} disabled={loading}>
                            {loading ? "Deleting..." : "Delete"}
                        </Button>
                    </div>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    )
}
