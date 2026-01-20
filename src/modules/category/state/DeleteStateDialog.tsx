import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteState } from './hooks'
import type { State } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteStateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: State | null
}

export default function DeleteStateDialog({ open, onOpenChange, onSuccess, data }: DeleteStateDialogProps) {
  const { language, t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteState()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.state_ID)
      toast({
        title: t.state.success,
        description: t.state.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.state.deleteFailed
      toast({
        title: t.state.error,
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
          <DialogTitle className="text-base font-bold">{t.state.confirmDelete}</DialogTitle>
          <DialogDescription className="sr-only">Delete state confirmation</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.state.deleteMessage} <strong>{data.state_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.state.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.state.deleting : t.state.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
