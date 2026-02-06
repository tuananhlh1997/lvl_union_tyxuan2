import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteQualification } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Qualification } from './api'

interface DeleteQualificationDialogProps {
  open: boolean
  data: Qualification | null
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
}

export default function DeleteQualificationDialog({ open, data, onOpenChange, onSuccess }: DeleteQualificationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteQualification()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.qualification_ID)
      toast({ title: t.qualification.success, description: t.qualification.deleteSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess(data.qualification_ID)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.qualification.deleteFailed
      if (errorMsg) {
        toast({ title: t.qualification.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.qualification.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.qualification.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.qualification.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.qualification_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.qualification.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.qualification.deleting : t.qualification.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
