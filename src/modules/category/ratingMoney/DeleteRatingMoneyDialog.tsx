import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteRatingMoney } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type RatingMoney } from './api'

interface DeleteRatingMoneyDialogProps {
  open: boolean
  data: RatingMoney | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteRatingMoneyDialog({ open, data, onOpenChange, onSuccess }: DeleteRatingMoneyDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteRatingMoney()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync({
        positionId: data.position_ID,
        ratingSerialKey: data.rating_Serial_Key
      })
      toast({ title: t.ratingMoney.success, description: t.ratingMoney.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      // Return composite ID for grid removal
      onSuccess(`${data.position_ID}_${data.rating_Serial_Key}`)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.ratingMoney.deleteFailed
      if (errorMsg) {
        toast({ title: t.ratingMoney.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.ratingMoney.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.ratingMoney.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.ratingMoney.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">
            "{data.rating_ID} - {data.position_ID} - {new Intl.NumberFormat('vi-VN').format(data.rating_Money)}"
          </p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.ratingMoney.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.ratingMoney.deleting : t.ratingMoney.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
