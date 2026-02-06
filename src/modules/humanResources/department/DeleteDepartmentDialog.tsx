import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteDepartment } from './departmentHooks'
import type { Department } from './departmentApi'

interface DeleteDepartmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
  data: Department | null
}

export default function DeleteDepartmentDialog({ open, onOpenChange, onSuccess, data }: DeleteDepartmentDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteDepartment()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.department_ID)
      toast({
        title: 'Thành công',
        description: 'Xóa đơn vị thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess(data.department_ID)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa đơn vị thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>Xác nhận xóa</DialogTitle></VisuallyHidden>
        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">Xác nhận xóa</h3>
          <p className="text-xs text-gray-500">Bạn có chắc chắn muốn xóa đơn vị này?</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.department_Name}"</p>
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
