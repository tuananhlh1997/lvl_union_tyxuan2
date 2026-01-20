import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteNation } from './hooks'
import type { Nation } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteNationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Nation | null
}

export default function DeleteNationDialog({ open, onOpenChange, onSuccess, data }: DeleteNationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteNation()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.nation_Serial_Key)
      toast({
        title: t.nation.success,
        description: t.nation.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.nation.deleteFailed
      toast({
        title: t.nation.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogDescription className="sr-only">Delete nation confirmation dialog</DialogDescription>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.nation.confirmDelete}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.nation.deleteMessage} <strong>{data.nation_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.nation.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.nation.deleting : t.nation.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
