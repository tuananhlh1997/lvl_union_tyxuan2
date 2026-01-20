import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteRating, type Rating } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteRatingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Rating | null
}

export default function DeleteRatingDialog({ open, onOpenChange, onSuccess, data }: DeleteRatingDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteRating()

  const handleDelete = async () => {
    if (!data) return

    try {
      await deleteMutation.mutateAsync(data.rating_Serial_Key)
      toast({ title: t.rating.success, description: t.rating.deleteSuccess, variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      const errorMsg = language === 'vi' ? (error?.response?.data?.messageVi || error?.response?.data?.message) : (error?.response?.data?.message || error?.response?.data?.messageVi) || t.rating.deleteFailed
      toast({ title: t.rating.error, description: errorMsg, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogDescription className="sr-only">Delete rating confirmation dialog</DialogDescription>
        <DialogHeader>
          <DialogTitle>{t.rating.confirmDelete}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-gray-600">
            {t.rating.deleteMessage} <span className="font-semibold">{data?.rating_Name}</span>?
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending}>
            {t.rating.cancel}
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? t.rating.deleting : t.rating.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
