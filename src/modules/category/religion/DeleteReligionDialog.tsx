import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteReligion } from './hooks'
import type { Religion } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteReligionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Religion | null
}

export default function DeleteReligionDialog({ open, onOpenChange, onSuccess, data }: DeleteReligionDialogProps) {
  const { language, t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteReligion()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.religion_Serial_Key)
      toast({
        title: t.religion.success,
        description: t.religion.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.religion.deleteFailed
      toast({
        title: t.religion.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.religion.confirmDelete}</DialogTitle>
          <DialogDescription className="sr-only">Delete religion confirmation</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.religion.deleteMessage} <strong>{data.religion_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.religion.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.religion.deleting : t.religion.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
