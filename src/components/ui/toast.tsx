import * as React from "react"
import * as ToastPrimitives from "@radix-ui/react-toast"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"

const ToastProvider = ToastPrimitives.Provider

const ToastViewport = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Viewport>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Viewport
        ref={ref}
        className="fixed bottom-6 right-6 z-[100] flex flex-col-reverse gap-3"
        {...props}
    />
))
ToastViewport.displayName = ToastPrimitives.Viewport.displayName

const toastVariants = cva(
    "group pointer-events-auto relative overflow-hidden rounded-xl border-2 shadow-2xl transition-all duration-300 data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-bottom-full flex flex-col w-[340px]",
    {
        variants: {
            variant: {
                default: "border-gray-300 bg-white text-gray-900 shadow-gray-300/60",
                destructive: "border-red-400 bg-gradient-to-br from-red-100 via-red-50 to-blue-100 text-red-800 shadow-red-300/50",
                success: "border-emerald-400 bg-gradient-to-br from-emerald-100 via-green-50 to-teal-100 text-emerald-800 shadow-emerald-300/50",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

interface ToastProps extends React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root>,
    VariantProps<typeof toastVariants> {
    duration?: number
}

const Toast = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Root>,
    ToastProps
>(({ className, variant, duration = 3000, children, ...props }, ref) => {
    return (
        <ToastPrimitives.Root
            ref={ref}
            className={toastVariants({ variant, className })}
            duration={duration}
            {...props}
        >
            <div className="p-4 pb-3">
                {children}
            </div>
            {/* Progress bar */}
            <div className="h-1.5 w-full bg-gray-200 overflow-hidden">
                <div
                    className={`h-full origin-left animate-progress ${variant === 'destructive'
                        ? 'bg-gradient-to-r from-red-500 to-blue-600'
                        : variant === 'success'
                            ? 'bg-gradient-to-r from-emerald-500 to-green-600'
                            : 'bg-gradient-to-r from-blue-500 to-indigo-600'
                        }`}
                    style={{
                        animation: `progress ${duration}ms linear forwards`
                    }}
                />
            </div>
            <style>{`
                @keyframes progress {
                    from { transform: scaleX(1); }
                    to { transform: scaleX(0); }
                }
            `}</style>
        </ToastPrimitives.Root>
    )
})
Toast.displayName = ToastPrimitives.Root.displayName

const ToastAction = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Action>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Action
        ref={ref}
        className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
        {...props}
    />
))
ToastAction.displayName = ToastPrimitives.Action.displayName

const ToastClose = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Close>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => {
    const getCloseLabel = () => {
        if (typeof window !== 'undefined') {
            const lang = localStorage.getItem('language') || 'vi'
            return lang === 'vi' ? 'ÄÃ³ng' : 'Close'
        }
        return 'Close'
    }

    return (
        <ToastPrimitives.Close
            ref={ref}
            className="absolute right-3 top-3 rounded-full p-1.5 text-gray-400 opacity-0 transition-all duration-200 hover:opacity-100 hover:bg-gray-100/80 hover:text-gray-600 group-hover:opacity-70 focus:opacity-100 focus:outline-none"
            toast-close=""
            aria-label={getCloseLabel()}
            {...props}
        >
            <X className="h-4 w-4" />
        </ToastPrimitives.Close>
    )
})
ToastClose.displayName = ToastPrimitives.Close.displayName

const ToastTitle = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Title>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Title
        ref={ref}
        className="text-sm font-semibold leading-tight tracking-tight"
        {...props}
    />
))
ToastTitle.displayName = ToastPrimitives.Title.displayName

const ToastDescription = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Description>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Description
        ref={ref}
        className="text-xs opacity-75 leading-relaxed mt-1"
        {...props}
    />
))
ToastDescription.displayName = ToastPrimitives.Description.displayName

type ToastActionElement = React.ReactElement<any>

export {
    type ToastActionElement,
    Toast,
    ToastAction,
    ToastClose,
    ToastDescription,
    ToastProvider,
    ToastTitle,
    ToastViewport,
}
