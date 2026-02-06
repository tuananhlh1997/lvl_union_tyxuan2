import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden, DialogDescription, DialogHeader } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeletePersonDiscipline } from './hooks'
import { type PersonDiscipline } from './api'

interface DeletePersonDisciplineDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedItem?: any) => void
  isDark?: boolean
  data: PersonDiscipline | null
}

export default function DeletePersonDisciplineDialog({ open, onOpenChange, onSuccess, isDark = false, data }: DeletePersonDisciplineDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeletePersonDiscipline()

  const handleDelete = async () => {
    if (!data) return
    try {
      const disciplineStartDate = data.ngaybdthihanhkl.split('T')[0]
      await deleteMutation.mutateAsync({
        personSerialKey: data.sothe,
        disciplineStartDate: disciplineStartDate,
      })
      onOpenChange(false)
      onSuccess(data)
      toast({
        title: 'Thành công',
        description: 'Xóa kỷ luật thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa kỷ luật thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" onEscapeKeyDown={() => onOpenChange(false)} aria-describedby={undefined}>
        <VisuallyHidden>
          <DialogHeader>
            <DialogTitle>Xóa nhân viên kỷ luật</DialogTitle>
            <DialogDescription>Xác nhận xóa nhân viên kỷ luật</DialogDescription>
          </DialogHeader>
        </VisuallyHidden>
        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">Xác nhận xóa</h3>
          <p className="text-xs text-gray-500">Bạn có chắc chắn muốn xóa kỷ luật này?</p>
          <p className="text-sm font-medium text-red-600 mt-2">
            "{data ? `${data.hoten}` : ''}"
          </p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            Hủy
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
