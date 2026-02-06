import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteEducation } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import type { Education } from './api'

interface DeleteEducationDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: (deletedId: string) => void
    data: Education | null
}

export default function DeleteEducationDialog({ open, onOpenChange, onSuccess, data }: DeleteEducationDialogProps) {
    const { t } = useLanguage()
    const { toast } = useToast()
    const deleteMutation = useDeleteEducation()

    const handleDelete = async () => {
        if (!data) return
        try {
            await deleteMutation.mutateAsync(data.education_ID)
            toast({
                title: t.education.success,
                description: t.education.deleteSuccess,
                variant: 'success',
            })
            onOpenChange(false)
            // Trả về ID đã xóa để optimistic update
            onSuccess(data.education_ID)
        } catch (err) {
            const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.education.deleteFailed
            if (errorMsg) {
                toast({
                    title: t.education.error,
                    description: errorMsg,
                    variant: 'destructive',
                })
            }
        }
    }

    if (!data) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.education.confirmDelete}</DialogTitle></VisuallyHidden>
                {/* Content - Compact */}
                <div className="p-4 text-center">
                    <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.education.confirmDelete}</h3>
                    <p className="text-xs text-gray-500">{t.education.deleteMessage}</p>
                    <p className="text-sm font-medium text-red-600 mt-2">"{data.education_Name}"</p>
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
                        {t.education.cancel}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                        className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
                    >
                        {deleteMutation.isPending ? t.education.deleting : t.education.delete}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
