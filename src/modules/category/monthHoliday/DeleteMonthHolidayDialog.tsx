import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteMonthHoliday } from './hooks'
import type { MonthHoliday } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteMonthHolidayDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: MonthHoliday | null
}

export default function DeleteMonthHolidayDialog({ open, onOpenChange, onSuccess, data }: DeleteMonthHolidayDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteMonthHoliday()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.month_Year)
      toast({
        title: t.monthHoliday.success,
        description: t.monthHoliday.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.monthHoliday.deleteFailed
      toast({
        title: t.monthHoliday.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogDescription className="sr-only">Delete month holiday confirmation dialog</DialogDescription>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.monthHoliday.confirmDelete}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.monthHoliday.deleteMessage} <strong>{data?.month_Year}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.monthHoliday.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.monthHoliday.deleting : t.monthHoliday.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
