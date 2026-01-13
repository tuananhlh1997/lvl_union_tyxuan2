import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteCausesAccident, type CausesAccident } from './hooks'

interface DeleteCausesAccidentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: CausesAccident | null
}

export default function DeleteCausesAccidentDialog({ open, onOpenChange, onSuccess, data }: DeleteCausesAccidentDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteCausesAccident()

  const handleDelete = async () => {
    if (!data) return

    try {
      await deleteMutation.mutateAsync(data.causes_Accident_ID)
      toast({ title: 'Thành công', description: 'Xóa loại tai nạn lao động thành công', variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({ title: 'Lỗi', description: error.response?.data?.messageVi || 'Xóa loại tai nạn lao động thất bại', variant: 'destructive' })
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
            Bạn có chắc chắn muốn xóa loại tai nạn lao động <span className="font-semibold">{data?.causes_Accident_Name}</span> không?
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending}>
            Hủy
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
