import { useState, useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteLaborReferral } from './hooks'
import type { LaborReferralItem } from './api'
import { AlertTriangle } from 'lucide-react'

interface DeleteLaborReferralDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: (item: LaborReferralItem) => void
    item: LaborReferralItem | null
}

export default function DeleteLaborReferralDialog({ open, onOpenChange, onSuccess, item }: DeleteLaborReferralDialogProps) {
    const { toast } = useToast()
    const deleteMutation = useDeleteLaborReferral()

    const handleDelete = async () => {
        if (!item) return

        try {
            const dateStr = item.ngayvao ? item.ngayvao.split('T')[0] : ''

            if (!dateStr) {
                toast({ title: 'Lỗi', description: 'Ngày vào không hợp lệ', variant: 'destructive' })
                return
            }

            const result: any = await deleteMutation.mutateAsync({
                personId: item.sothe,
                date: dateStr
            })

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: 'Xóa thành công',
                    variant: 'success',
                })
                onOpenChange(false)
                onSuccess?.(item)
            } else {
                toast({
                    title: 'Lỗi',
                    description: result.messageVi || result.message || 'Xóa thất bại',
                    variant: 'destructive',
                })
            }
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.response?.data?.messageVi || 'Xóa thất bại',
                variant: 'destructive',
            })
        }
    }

    if (!item) return null

    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return dateString
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Xác nhận xóa</DialogTitle></VisuallyHidden>

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <span className="text-sm font-medium text-white">Xác nhận xóa</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-4">
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 mb-2">
                                Bạn có chắc chắn muốn xóa bản ghi của nhân viên này?
                            </p>
                            <div className="text-xs text-gray-600 space-y-1 bg-gray-50 p-2 rounded">
                                <p><span className="font-medium">Mã NV:</span> {item.sothe}</p>
                                <p><span className="font-medium">Họ tên:</span> {item.hoten}</p>
                                <p><span className="font-medium">Ngày vào:</span> {formatDate(item.ngayvao)}</p>
                                <p><span className="font-medium">Người giới thiệu:</span> {item.hoteN_GIOITHIEU}</p>
                            </div>
                            <p className="text-xs text-red-500 mt-2">
                                Hành động này không thể hoàn tác!
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-7 px-3 text-xs"
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                        className="h-7 px-3 text-xs !bg-red-600 hover:!bg-red-700 !text-white"
                    >
                        {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
