import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteVacation } from './hooks'
import type { Vacation } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteVacationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Vacation | null
}

export default function DeleteVacationDialog({ open, onOpenChange, onSuccess, data }: DeleteVacationDialogProps) {
  const { language, t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteVacation()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.vacation_Serial_Key)
      toast({
        title: t.vacation.success,
        description: t.vacation.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.vacation.deleteFailed
      toast({
        title: t.vacation.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.vacation.confirmDelete}</DialogTitle>
          <DialogDescription className="sr-only">Delete vacation confirmation</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.vacation.deleteMessage} <strong>{data?.vacation_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.vacation.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.vacation.deleting : t.vacation.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
