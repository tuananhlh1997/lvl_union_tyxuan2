import { type Branch } from './departmentApi'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteBranch } from './departmentHooks'

interface DeleteBranchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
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
      onSuccess()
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
    <Dialog open={open}>
      <DialogContent className="max-w-sm p-2" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-sm font-bold">Xóa Ngành</DialogTitle>
        </DialogHeader>

        <div className="py-2">
          <p className="text-xs">
            Bạn có chắc chắn muốn xóa ngành <span className="font-bold">{data.branch_Name}</span> không?
          </p>
        </div>

        <DialogFooter className="gap-1.5">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-7 !text-xs !px-2">
            Hủy
          </Button>
          <Button size="sm" onClick={handleDelete} disabled={deleteMutation.isPending} className="!bg-red-600 hover:!bg-red-700 !text-white !h-7 !text-xs !px-2">
            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
