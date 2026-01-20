import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteCausesAccident, type CausesAccident } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteCausesAccidentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: CausesAccident | null
}

export default function DeleteCausesAccidentDialog({ open, onOpenChange, onSuccess, data }: DeleteCausesAccidentDialogProps) {
  const { t, language } = useLanguage()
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
      onSuccess()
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
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.causesAccident.confirmDelete}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.causesAccident.deleteMessage} <strong>{data.causes_Accident_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.causesAccident.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.causesAccident.deleting : t.causesAccident.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
