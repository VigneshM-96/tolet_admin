import { toast as sonnerToast } from "sonner"

type ToastType = "success" | "error" | "info" | "warning" | "default" | "destructive"

interface ToastOptions {
    title?: string
    description?: string
    type?: "success" | "error" | "info" | "warning" | "default"
    duration?: number
    actionLabel?: string
    onAction?: () => void
    variant?: ToastType;
}

export function useToast() {
    const showToast = (options: ToastOptions) => {
        const {
            title,
            description,
            type = "default",
            duration = 3000,
            actionLabel,
            onAction,
        } = options

        const action =
            actionLabel && onAction
                ? { label: actionLabel, onClick: onAction }
                : undefined

        if (type === "default") {
            sonnerToast(title || "", { description, duration, action })
        } else {
            ; (sonnerToast as any)[type](title || "", { description, duration, action })
        }
    }

    return { toast: showToast }
}
