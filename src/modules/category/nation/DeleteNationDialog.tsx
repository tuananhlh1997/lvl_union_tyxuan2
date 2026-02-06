import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteNation } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Nation } from './api'

interface DeleteNationDialogProps {
  open: boolean
  data: Nation | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedItem: Nation) => void
}

export default function DeleteNationDialog({ open, data, onOpenChange, onSuccess }: DeleteNationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteNation()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync({
        stateSerialKey: data.state_Serial_Key,
        nationSerialKey: data.nation_Serial_Key
      })
      toast({ title: t.nation.success, description: t.nation.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess(data)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.nation.deleteFailed
      if (errorMsg) {
        toast({ title: t.nation.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.nation.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.nation.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.nation.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.nation_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.nation.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.nation.deleting : t.nation.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
