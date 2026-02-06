import { type Branch } from './departmentApi'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteBranch } from './departmentHooks'

interface DeleteBranchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
  data: Branch | null
}

export default function DeleteBranchDialog({ open, onOpenChange, onSuccess, data }: DeleteBranchDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeleteBranch()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.branch_ID)
      toast({
        title: 'Thành công',
        description: 'Xóa ngành thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess(data.branch_ID)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa ngành thất bại'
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
          <p className="text-xs text-gray-500">Bạn có chắc chắn muốn xóa ngành này?</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.branch_Name}"</p>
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
