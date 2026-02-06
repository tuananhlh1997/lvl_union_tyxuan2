import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteDecided } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Decided } from './api'

interface DeleteDecidedDialogProps {
  open: boolean
  data: Decided | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteDecidedDialog({ open, data, onOpenChange, onSuccess }: DeleteDecidedDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteDecided()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.decided_Serial_Key)
      toast({ title: t.decided.success, description: t.decided.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess(data.decided_Serial_Key)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.decided.deleteFailed
      if (errorMsg) {
        toast({ title: t.decided.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.decided.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.decided.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.decided.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.decided_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.decided.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.decided.deleting : t.decided.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
