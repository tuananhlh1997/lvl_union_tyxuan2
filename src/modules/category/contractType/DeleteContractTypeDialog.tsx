import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteContractType } from './hooks'
import type { ContractType } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteContractTypeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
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
      onSuccess()
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.contractType.deleteFailed)
      toast({
        title: t.contractType.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.contractType.confirmDelete}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.contractType.deleteMessage} <strong>{data?.contract_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.contractType.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.contractType.deleting : t.contractType.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
