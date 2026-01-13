import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteQualification } from './hooks'
import type { Qualification } from './api'

interface DeleteQualificationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Qualification | null
}

export default function DeleteQualificationDialog({ open, onOpenChange, onSuccess, data }: DeleteQualificationDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteQualification()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.qualification_ID)
      toast({
        title: 'Thành công',
        description: 'Xóa trình độ thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa trình độ thất bại'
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
          Bạn có chắc chắn muốn xóa trình độ <strong>{data.qualification_Name}</strong>?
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
