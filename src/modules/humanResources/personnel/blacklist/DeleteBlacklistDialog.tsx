import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden, DialogDescription, DialogHeader } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteBlacklist } from './hooks'
import { type BlacklistPerson } from './api'

interface DeleteBlacklistDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: (deletedItem: BlacklistPerson) => void
    data: BlacklistPerson | null
}

export default function DeleteBlacklistDialog({ open, onOpenChange, onSuccess, data }: DeleteBlacklistDialogProps) {
    const { toast } = useToast()
    const deleteMutation = useDeleteBlacklist()

    const handleDelete = async () => {
        if (!data) return
        try {
            await deleteMutation.mutateAsync(data.nV_MA)
            onOpenChange(false)
            onSuccess(data)
            toast({
                title: 'Thành công',
                description: 'Xóa khỏi danh sách đen thành công',
                variant: 'success',
            })
        } catch (err) {
            const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa thất bại'
            toast({
                title: 'Lỗi',
                description: errorMsg,
                variant: 'destructive',
            })
        }
    }

    return (
        <Dialog open={open}>
            <DialogContent className="sm:max-w-[320px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" onEscapeKeyDown={() => onOpenChange(false)} aria-describedby={undefined}>
                <VisuallyHidden>
                    <DialogHeader>
                        <DialogTitle>Xóa khỏi danh sách đen</DialogTitle>
                        <DialogDescription>Xác nhận xóa khỏi danh sách đen</DialogDescription>
                    </DialogHeader>
                </VisuallyHidden>

                {/* Header - Red theme for delete */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <span className="text-sm font-medium text-white">Xác nhận xóa</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                <div className="p-4 text-center">
                    <p className="text-xs text-gray-600 mb-2">Bạn có chắc chắn muốn xóa nhân viên này khỏi danh sách đen?</p>
                    {data && (
                        <div className="bg-gray-50 rounded p-2 text-left text-xs space-y-0.5">
                            <div><span className="font-medium text-gray-700">Mã NV:</span> <span className="text-gray-900">{data.nV_MA}</span></div>
                            <div><span className="font-medium text-gray-700">Họ tên:</span> <span className="text-red-600 font-semibold">{data.nV_TEN}</span></div>
                            <div><span className="font-medium text-gray-700">Đơn vị:</span> <span className="text-gray-900">{data.dV_MA || '-'}</span></div>
                        </div>
                    )}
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
