import { toast } from 'sonner'

type ToastType = 'success' | 'error' | 'info' | 'warning'

export function showSubmittedData(
    message: string,
    type: ToastType = 'success'
) {
    toast[type](message)
}