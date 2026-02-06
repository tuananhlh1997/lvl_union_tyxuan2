import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteReasonDiscipline } from './hooks'
import { type ReasonDiscipline } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteReasonDisciplineDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: (deletedId: string) => void
    data: ReasonDiscipline | null
}

export default function DeleteReasonDisciplineDialog({ open, onOpenChange, onSuccess, data }: DeleteReasonDisciplineDialogProps) {
    const { t } = useLanguage()
    const { toast } = useToast()
    const deleteMutation = useDeleteReasonDiscipline()

    const handleDelete = async () => {
        if (!data) return

        try {
            await deleteMutation.mutateAsync(data.reason_ID)
            toast({
                title: t.reasonDiscipline.success,
                description: t.reasonDiscipline.deleteSuccess,
                variant: "success",
            })
            onSuccess(data.reason_ID)
            onOpenChange(false)
        } catch (error: any) {
            toast({
                title: t.reasonDiscipline.error,
                description: error?.response?.data?.message || t.reasonDiscipline.deleteFailed,
                variant: "destructive",
            })
        }
    }

    if (!data) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.reasonDiscipline.confirmDelete}</DialogTitle></VisuallyHidden>
                {/* Content - Compact */}
                <div className="p-4 text-center">
                    <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.reasonDiscipline.confirmDelete}</h3>
                    <p className="text-xs text-gray-500">{t.reasonDiscipline.deleteMessage}</p>
                    <p className="text-sm font-medium text-red-600 mt-2">"{data.reason_Name}"</p>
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
                        {t.reasonDiscipline.cancel}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                        className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
                    >
                        {deleteMutation.isPending ? t.reasonDiscipline.deleting : t.reasonDiscipline.delete}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
