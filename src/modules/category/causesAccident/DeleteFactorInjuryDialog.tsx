import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteFactorInjury, type FactorInjury } from './factorInjuryHooks'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteFactorInjuryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: FactorInjury | null
}

export default function DeleteFactorInjuryDialog({ open, onOpenChange, onSuccess, data }: DeleteFactorInjuryDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteFactorInjury()

  const handleDelete = async () => {
    if (!data) return

    try {
      await deleteMutation.mutateAsync(data.factors_Contributing_Injury_ID)
      toast({ title: t.causesAccident.success, description: t.causesAccident.deleteSuccess, variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({ title: t.causesAccident.error, description: error.response?.data?.messageVi || 'Xóa yếu tố thiết bị thất bại', variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Xác nhận xóa</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-gray-600">
            Bạn có chắc chắn muốn xóa yếu tố thiết bị <span className="font-semibold">{data?.factors_Contributing_Injury_Name}</span> không?
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending}>
            Hủy
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? t.causesAccident.deleting : t.causesAccident.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
