import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteForeignLanguage } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type ForeignLanguage } from './api'

interface DeleteForeignLanguageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
  data: ForeignLanguage | null
}

export default function DeleteForeignLanguageDialog({ open, onOpenChange, onSuccess, data }: DeleteForeignLanguageDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteForeignLanguage()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.foreign_Language_ID)
      toast({
        title: t.foreignLanguage.success,
        description: t.foreignLanguage.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess(data.foreign_Language_ID)
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.foreignLanguage.deleteFailed)
      if (errorMsg) {
        toast({ title: t.foreignLanguage.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.foreignLanguage.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.foreignLanguage.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.foreignLanguage.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.foreign_Language_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.foreignLanguage.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.foreignLanguage.deleting : t.foreignLanguage.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
