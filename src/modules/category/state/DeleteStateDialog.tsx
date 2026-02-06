import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteState } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type State } from './api'

interface DeleteStateDialogProps {
  open: boolean
  data: State | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteStateDialog({ open, data, onOpenChange, onSuccess }: DeleteStateDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteState()

  const handleDelete = async () => {
    if (!data) return
    try {
      // Use Serial Key if available, else ID
      const pk = data.state_Serial_Key || data.state_ID
      await deleteMutation.mutateAsync(pk)
      toast({ title: t.state.success, description: t.state.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      // Return ID for grid removal. Adjust if grid uses Serial Key.
      onSuccess(data.state_ID)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.state.deleteFailed
      if (errorMsg) {
        toast({ title: t.state.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.state.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.state.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.state.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.state_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.state.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.state.deleting : t.state.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
