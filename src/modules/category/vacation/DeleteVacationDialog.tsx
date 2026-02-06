import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteVacation } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Vacation } from './api'

interface DeleteVacationDialogProps {
  open: boolean
  data: Vacation | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteVacationDialog({ open, data, onOpenChange, onSuccess }: DeleteVacationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteVacation()

  const handleDelete = async () => {
    if (!data) return
    try {
      const pk = data.vacation_Serial_Key || data.vacation_ID
      await deleteMutation.mutateAsync(pk)
      toast({ title: t.vacation.success, description: t.vacation.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess(data.vacation_Serial_Key || data.vacation_ID) // Pass back whatever ID is used for grid key
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.vacation.deleteFailed
      if (errorMsg) {
        toast({ title: t.vacation.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.vacation.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.vacation.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.vacation.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.vacation_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.vacation.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.vacation.deleting : t.vacation.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
