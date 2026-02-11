import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useTransferChildSupport } from './hooks'

interface TransferChildSupportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
    thangnam: string
    donViTam: boolean
    count: number
}

export default function TransferChildSupportDialog({ open, onOpenChange, onSuccess, thangnam, donViTam, count }: TransferChildSupportDialogProps) {
    const { toast } = useToast()
    const transferMutation = useTransferChildSupport()
    const [isTransferring, setIsTransferring] = useState(false)

    // Format display month: 2026-02 -> 02/2026
    const formatMonthDisplay = (monthStr: string) => {
        if (!monthStr) return ''
        const [year, month] = monthStr.split('-')
        return `${month}/${year}`
    }

    const handleTransfer = async () => {
        setIsTransferring(true)
        try {
            const dateStr = thangnam + '-01'
            // Use ISO string as requested
            const isoDate = new Date(dateStr).toISOString()

            const result = await transferMutation.mutateAsync({
                thangnam: isoDate,
                donViTam: donViTam
            })

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: 'Chuyển trợ cấp thành công',
                    variant: 'success',
                })
                onOpenChange(false)
                onSuccess?.()
            } else {
                toast({
                    title: 'Lỗi',
                    description: result.messageVi || result.message || 'Chuyển trợ cấp thất bại',
                    variant: 'destructive',
                })
            }
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.response?.data?.messageVi || err?.response?.data?.message || 'Có lỗi xảy ra khi chuyển trợ cấp',
                variant: 'destructive',
            })
        } finally {
            setIsTransferring(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[350px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Xác nhận chuyển trợ cấp</DialogTitle></VisuallyHidden>
                <VisuallyHidden><DialogDescription>Dialog xác nhận chuyển trợ cấp cho tháng được chọn</DialogDescription></VisuallyHidden>

                {/* Content */}
                <div className="p-5 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 mb-3">
                        <svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                        </svg>
                    </div>

                    <h3 className="text-base font-semibold text-gray-900 mb-1">Xác nhận chuyển trợ cấp</h3>
                    <p className="text-xs text-gray-500 mb-4">Bạn có chắc muốn chuyển dữ liệu trợ cấp này không?</p>

                    <div className="bg-gray-50 rounded-lg p-3 text-sm border border-gray-100 text-left space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-500 text-xs">Tháng:</span>
                            <span className="font-medium text-gray-900">{formatMonthDisplay(thangnam)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500 text-xs">Số lượng:</span>
                            <span className="font-medium text-gray-900">{count} bản ghi</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500 text-xs">Loại:</span>
                            <span className="font-medium text-gray-900">{donViTam ? 'Đơn vị tạm' : 'Chính thức'}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 px-5 pb-5 pt-0">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={isTransferring}
                        className="flex-1 h-9 text-xs border border-gray-200"
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleTransfer}
                        disabled={isTransferring}
                        className="flex-1 h-9 text-xs !bg-orange-600 hover:!bg-orange-700 !text-white shadow-sm"
                    >
                        {isTransferring ? 'Đang xử lý...' : 'Xác nhận chuyển'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
