import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteRatingMoney, type RatingMoney } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteRatingMoneyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: RatingMoney | null
}

export default function DeleteRatingMoneyDialog({ open, onOpenChange, onSuccess, data }: DeleteRatingMoneyDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteRatingMoney()

  const handleDelete = async () => {
    if (!data) return

    try {
      await deleteMutation.mutateAsync({ positionId: data.position_ID, ratingSerialKey: data.rating_Serial_Key })
      toast({ title: t.ratingMoney.success, description: t.ratingMoney.deleteSuccess, variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      const errorMsg = language === 'vi' ? (error?.response?.data?.messageVi || error?.response?.data?.message) : (error?.response?.data?.message || error?.response?.data?.messageVi) || t.ratingMoney.deleteFailed
      toast({ title: t.ratingMoney.error, description: errorMsg, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogDescription className="sr-only">Delete rating money confirmation dialog</DialogDescription>
        <DialogHeader>
          <DialogTitle>{t.ratingMoney.confirmDelete}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-gray-600">
            {t.ratingMoney.deleteMessage} <span className="font-semibold">{data?.position_ID} - {data?.rating_ID}</span>?
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending}>
            {t.ratingMoney.cancel}
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? t.ratingMoney.deleting : t.ratingMoney.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
