import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteRating } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Rating } from './api'

interface DeleteRatingDialogProps {
  open: boolean
  data: Rating | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteRatingDialog({ open, data, onOpenChange, onSuccess }: DeleteRatingDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteRating()

  const handleDelete = async () => {
    if (!data) return
    try {
      const pk = data.rating_Serial_Key || data.rating_ID
      await deleteMutation.mutateAsync(pk)
      toast({ title: t.rating.success, description: t.rating.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess(data.rating_Serial_Key || data.rating_ID)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.rating.deleteFailed
      if (errorMsg) {
        toast({ title: t.rating.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.rating.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.rating.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.rating.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.rating_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.rating.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.rating.deleting : t.rating.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
