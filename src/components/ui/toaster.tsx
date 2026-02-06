import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { useToast } from "@/components/ui/use-toast"
import { CheckCircle2, AlertCircle, Bell } from "lucide-react"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, duration = 2000, ...props }) {
        return (
          <Toast key={id} variant={variant} duration={duration} {...props}>
            <div className="flex items-start gap-3 flex-1 pr-6">
              <div className={`flex-shrink-0 p-1.5 rounded-lg ${variant === 'success'
                ? 'bg-emerald-200'
                : variant === 'destructive'
                  ? 'bg-red-200'
                  : 'bg-blue-200'
                }`}>
                {variant === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-700" />}
                {variant === 'destructive' && <AlertCircle className="h-5 w-5 text-red-700" />}
                {variant !== 'success' && variant !== 'destructive' && <Bell className="h-5 w-5 text-blue-700" />}
              </div>
              <div className="grid gap-0.5 flex-1 min-w-0">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && (
                  <ToastDescription>{description}</ToastDescription>
                )}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
