import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteContractType } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type ContractType } from './api'

interface DeleteContractTypeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
  data: ContractType | null
}

export default function DeleteContractTypeDialog({ open, onOpenChange, onSuccess, data }: DeleteContractTypeDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteContractType()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.contract_Serial_Key)
      toast({
        title: t.contractType.success,
        description: t.contractType.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess(data.contract_Serial_Key)
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message) || t.contractType.deleteFailed
      if (errorMsg) {
        toast({
          title: t.contractType.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.contractType.confirmDelete}</DialogTitle></VisuallyHidden>

        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.contractType.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.contractType.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.contract_Name}"</p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.contractType.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.contractType.deleting : t.contractType.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
