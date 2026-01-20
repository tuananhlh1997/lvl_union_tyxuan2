import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteForeignLanguage } from './hooks'
import type { ForeignLanguage } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteForeignLanguageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: ForeignLanguage | null
}

export default function DeleteForeignLanguageDialog({ open, onOpenChange, onSuccess, data }: DeleteForeignLanguageDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteForeignLanguage()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.foreign_Language_ID)
      toast({
        title: t.foreignLanguage.success,
        description: t.foreignLanguage.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.foreignLanguage.deleteFailed)
      toast({
        title: t.foreignLanguage.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.foreignLanguage.confirmDelete}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.foreignLanguage.deleteMessage} <strong>{data?.foreign_Language_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.foreignLanguage.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.foreignLanguage.deleting : t.foreignLanguage.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
