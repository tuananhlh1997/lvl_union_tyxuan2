import { useState, useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteCommissionMoney } from './hooks'
import type { CommissionMoneyItem } from './api'
import { AlertTriangle } from 'lucide-react'

interface DeleteCommissionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    item: CommissionMoneyItem | null
    yearmonth: string
    onSuccess: () => void
}

export default function DeleteCommissionDialog({ open, onOpenChange, item, yearmonth, onSuccess }: DeleteCommissionDialogProps) {
    const { toast } = useToast()
    const deleteMutation = useDeleteCommissionMoney()

    useEffect(() => {
        if (open) {
            deleteMutation.reset()
        }
    }, [open])

    const handleDelete = async () => {
        if (!item) return

        try {
            const dateStr = yearmonth + '-01'
            const isoDate = new Date(dateStr).toISOString()

            const result = await deleteMutation.mutateAsync({
                yearmonth: isoDate,
                nguoiGT: item.stNguoiGT,
                nguoiDuocGT: item.stNguoiDuocGT
            })

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: result.messageVi || 'Xóa thành công',
                    variant: 'success',
                })
                onSuccess()
                onOpenChange(false)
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
                description: err?.response?.data?.messageVi || err?.response?.data?.message || 'Có lỗi xảy ra',
                variant: 'destructive',
            })
        }
    }

    if (!item) return null

    // Format money for display
    const formatMoney = (value: number) => {
        return new Intl.NumberFormat('vi-VN').format(value)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Xác nhận xóa</DialogTitle></VisuallyHidden>
                {/* Header - Compact */}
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
                                Bạn có chắc chắn muốn xóa bản ghi này?
                            </p>
                            <div className="text-xs text-gray-600 space-y-1 bg-gray-50 p-2 rounded">
                                <p><span className="font-medium">Người giới thiệu:</span> {item.tenNguoiGT} ({item.stNguoiGT})</p>
                                <p><span className="font-medium">Người được GT:</span> {item.tenNguoiDuocGT} ({item.stNguoiDuocGT})</p>
                                <p><span className="font-medium">Tiền hoa hồng:</span> <span className="text-green-600 font-medium">{formatMoney(item.commission_Money)} VNĐ</span></p>
                            </div>
                            <p className="text-xs text-red-500 mt-2">
                                Hành động này không thể hoàn tác!
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer - Compact */}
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
