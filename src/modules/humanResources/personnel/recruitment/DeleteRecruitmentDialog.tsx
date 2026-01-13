import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteRecruitment } from './hooks'
import type { Recruitment } from './api'

interface DeleteRecruitmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Recruitment | null
}

export default function DeleteRecruitmentDialog({ open, onOpenChange, onSuccess, data }: DeleteRecruitmentDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteRecruitment()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.id)
      toast({
        title: 'Thành công',
        description: 'Xóa hồ sơ tuyển dụng thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa hồ sơ tuyển dụng thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Xác nhận xóa</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          Bạn có chắc chắn muốn xóa hồ sơ tuyển dụng của <strong>{data.hoTen}</strong> (Mã HS: <strong>{data.id}</strong>)?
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
