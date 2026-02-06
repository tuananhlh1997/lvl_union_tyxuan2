import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { deleteUnionVisitApi, type UnionVisitData } from './api'
import { toast } from '@/components/ui/use-toast'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'

interface DeleteUnionVisitDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: UnionVisitData | null
}

export default function DeleteUnionVisitDialog({
  open,
  onOpenChange,
  onSuccess,
  data,
}: DeleteUnionVisitDialogProps) {
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!data) return
      await deleteUnionVisitApi(data.person_ID)
    },
    onSuccess: () => {
      toast({
        title: 'Thành công',
        description: 'Xóa dữ liệu thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    },
    onError: () => {
      toast({
        title: 'Lỗi',
        description: 'Xóa dữ liệu thất bại',
        variant: 'destructive',
      })
    },
  })

  if (!open || !data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>Xác nhận xóa</DialogTitle></VisuallyHidden>
        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">Xác nhận xóa</h3>
          <p className="text-xs text-gray-500">Bạn có chắc chắn muốn xóa dữ liệu thăm hỏi?</p>
          <p className="text-sm font-medium text-red-600 mt-2">
            "{data ? data.person_Name : ''}"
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
            onClick={() => deleteMutation.mutate()}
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
