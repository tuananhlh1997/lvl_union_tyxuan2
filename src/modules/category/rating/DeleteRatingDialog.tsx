import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteRating, type Rating } from './hooks'

interface DeleteRatingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Rating | null
}

export default function DeleteRatingDialog({ open, onOpenChange, onSuccess, data }: DeleteRatingDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteRating()

  const handleDelete = async () => {
    if (!data) return

    try {
      await deleteMutation.mutateAsync(data.rating_Serial_Key)
      toast({ title: 'Thành công', description: 'Xóa loại bình bầu thành công', variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({ title: 'Lỗi', description: error.response?.data?.messageVi || 'Xóa loại bình bầu thất bại', variant: 'destructive' })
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
            Bạn có chắc chắn muốn xóa loại bình bầu <span className="font-semibold">{data?.rating_Name}</span> không?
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
