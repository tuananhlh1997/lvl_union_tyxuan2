import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteReligion } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Religion } from './api'

interface DeleteReligionDialogProps {
  open: boolean
  data: Religion | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteReligionDialog({ open, data, onOpenChange, onSuccess }: DeleteReligionDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteReligion()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.religion_Serial_Key)
      toast({ title: t.religion.success, description: t.religion.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess(data.religion_Serial_Key)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.religion.deleteFailed
      if (errorMsg) {
        toast({ title: t.religion.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.religion.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.religion.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.religion.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.religion_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.religion.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.religion.deleting : t.religion.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
