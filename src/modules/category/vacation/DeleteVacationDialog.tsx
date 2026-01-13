import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteVacation } from './hooks'
import type { Vacation } from './api'

interface DeleteVacationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Vacation | null
}

export default function DeleteVacationDialog({ open, onOpenChange, onSuccess, data }: DeleteVacationDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteVacation()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.vacation_Serial_Key)
      toast({
        title: 'Thành công',
        description: 'Xóa loại phép thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa loại phép thất bại'
      toast({
        title: 'Lỗi',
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
          Bạn có chắc chắn muốn xóa loại phép <strong>{data?.vacation_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
