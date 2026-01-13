import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteRatingMoney, type RatingMoney } from './hooks'

interface DeleteRatingMoneyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: RatingMoney | null
}

export default function DeleteRatingMoneyDialog({ open, onOpenChange, onSuccess, data }: DeleteRatingMoneyDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteRatingMoney()

  const handleDelete = async () => {
    if (!data) return

    try {
      await deleteMutation.mutateAsync({ positionId: data.position_ID, ratingSerialKey: data.rating_Serial_Key })
      toast({ title: 'Thành công', description: 'Xóa bình bầu chức vụ thành công', variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({ title: 'Lỗi', description: error.response?.data?.messageVi || 'Xóa bình bầu chức vụ thất bại', variant: 'destructive' })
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
            Bạn có chắc chắn muốn xóa bình bầu chức vụ <span className="font-semibold">{data?.position_ID} - {data?.rating_ID}</span> không?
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
