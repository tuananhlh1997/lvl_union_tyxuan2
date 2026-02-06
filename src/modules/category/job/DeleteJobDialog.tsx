import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteJob } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Job } from './api'

interface DeleteJobDialogProps {
  open: boolean
  data: Job | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteJobDialog({ open, data, onOpenChange, onSuccess }: DeleteJobDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteJob()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.job_Serial_Key)
      toast({ title: t.job.success, description: t.job.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess(data.job_Serial_Key)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.job.deleteFailed
      if (errorMsg) {
        toast({ title: t.job.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.job.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.job.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.job.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.job_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.job.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.job.deleting : t.job.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
