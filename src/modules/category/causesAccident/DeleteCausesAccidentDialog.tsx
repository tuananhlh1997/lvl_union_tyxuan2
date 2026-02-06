import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteCausesAccident } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type CausesAccident } from './api'

interface DeleteCausesAccidentDialogProps {
  open: boolean
  data: CausesAccident | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteCausesAccidentDialog({ open, data, onOpenChange, onSuccess }: DeleteCausesAccidentDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteCausesAccident()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.causes_Accident_ID)
      toast({
        title: t.causesAccident.success,
        description: t.causesAccident.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess(data.causes_Accident_ID)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.causesAccident.deleteFailed
      if (errorMsg) {
        toast({
          title: t.causesAccident.error,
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
        <VisuallyHidden><DialogTitle>{t.causesAccident.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.causesAccident.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.causesAccident.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.causes_Accident_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.causesAccident.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.causesAccident.deleting : t.causesAccident.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
