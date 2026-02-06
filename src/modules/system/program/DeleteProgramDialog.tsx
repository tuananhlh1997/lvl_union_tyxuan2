import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteMenu } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import type { WebMenu } from './api'

interface DeleteProgramDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
    data: WebMenu | null
}

export default function DeleteProgramDialog({ open, onOpenChange, onSuccess, data }: DeleteProgramDialogProps) {
    const { t } = useLanguage()
    const { toast } = useToast()
    const deleteMutation = useDeleteMenu()

    const handleDelete = async () => {
        if (!data) return
        try {
            await deleteMutation.mutateAsync(data.menu_ID)
            toast({
                title: t.program.success,
                description: t.program.deleteSuccess,
                variant: 'success',
            })
            onOpenChange(false)
            onSuccess?.()
        } catch (err) {
            const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.program.deleteFailed
            toast({
                title: t.program.error,
                description: errorMsg,
                variant: 'destructive',
            })
        }
    }

    if (!data) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.program.confirmDelete}</DialogTitle></VisuallyHidden>
                {/* Content - Compact */}
                <div className="p-4 text-center">
                    <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.program.confirmDelete}</h3>
                    <p className="text-xs text-gray-500">{t.program.deleteMessage}</p>
                    <p className="text-sm font-medium text-red-600 mt-2">"{data.menu_Name}"</p>
                </div>

                {/* Actions - Compact */}
                <div className="flex gap-2 px-4 pb-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={deleteMutation.isPending}
                        className="flex-1 h-8 text-xs"
                    >
                        {t.program.cancel}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                        className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
                    >
                        {deleteMutation.isPending ? t.program.deleting : t.program.delete}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
