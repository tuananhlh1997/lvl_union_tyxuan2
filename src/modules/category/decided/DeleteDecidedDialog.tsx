import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteDecided } from './hooks'
import type { Decided } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteDecidedDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Decided | null
}

export default function DeleteDecidedDialog({ open, onOpenChange, onSuccess, data }: DeleteDecidedDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteDecided()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.decided_Serial_Key)
      toast({
        title: t.decided.success,
        description: t.decided.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.decided.deleteFailed
      toast({
        title: t.decided.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Xác nhận xóa</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          Bạn có chắc chắn muốn xóa quyết định <strong>{data?.decided_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.decided.deleting : t.decided.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
