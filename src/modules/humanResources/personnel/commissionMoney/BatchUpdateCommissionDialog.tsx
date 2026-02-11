import { useState, useRef, useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateCommissionMoney } from './hooks'
import type { CommissionMoneyItem } from './api'
import { Layers } from 'lucide-react'

interface BatchUpdateCommissionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    selectedItems: CommissionMoneyItem[]
    yearmonth: string
    onSuccess: (updatedMoney: number) => void
}

export default function BatchUpdateCommissionDialog({ open, onOpenChange, selectedItems, yearmonth, onSuccess }: BatchUpdateCommissionDialogProps) {
    const { toast } = useToast()
    const updateMutation = useUpdateCommissionMoney()
    const [money, setMoney] = useState<string>('0')
    const moneyInputRef = useRef<HTMLInputElement>(null)
    const [progress, setProgress] = useState(0)
    const [isUpdating, setIsUpdating] = useState(false)

    useEffect(() => {
        if (open) {
            setMoney('0')
            setProgress(0)
            setIsUpdating(false)
            updateMutation.reset()
            setTimeout(() => moneyInputRef.current?.focus(), 0)
        }
    }, [open])

    const formatMoneyDisplay = (value: string) => {
        const numStr = value.replace(/\D/g, '')
        if (!numStr) return ''
        return new Intl.NumberFormat('vi-VN').format(parseInt(numStr))
    }

    const handleMoneyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        if (val === '') {
            setMoney('')
            return
        }
        const rawValue = val.replace(/[.,]/g, '')
        if (!/^\d+$/.test(rawValue)) return

        setMoney(rawValue)
    }

    const handleSubmit = async () => {
        if (selectedItems.length === 0) return

        setIsUpdating(true)
        const amount = parseInt(money.replace(/[.,]/g, '') || '0')
        const dateStr = yearmonth + '-01'
        const isoDate = new Date(dateStr).toISOString()
        let successCount = 0
        let failCount = 0

        for (let i = 0; i < selectedItems.length; i++) {
            const item = selectedItems[i]
            try {
                const payload = {
                    nguoiGT: item.stNguoiGT,
                    nguoiDuocGT: item.stNguoiDuocGT,
                    tien: amount,
                    yearmonth: isoDate
                }

                await updateMutation.mutateAsync(payload)
                successCount++
            } catch (error) {
                console.error(`Failed to update for ${item.tenNguoiGT}`, error)
                failCount++
            }
            setProgress(Math.round(((i + 1) / selectedItems.length) * 100))
        }

        setIsUpdating(false)

        if (successCount > 0) {
            toast({
                title: 'Hoàn tất',
                description: `Đã cập nhật thành công ${successCount}/${selectedItems.length} dòng`,
                variant: 'success',
            })
            onSuccess(amount)
            onOpenChange(false)
        } else {
            toast({
                title: 'Lỗi',
                description: 'Cập nhật thất bại toàn bộ',
                variant: 'destructive',
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={(val) => !isUpdating && onOpenChange(val)}>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Cập nhật hàng loạt</DialogTitle></VisuallyHidden>
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
                    <span className="text-sm font-medium text-white flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        Cập nhật hàng loạt ({selectedItems.length} dòng)
                    </span>
                    {!isUpdating && (
                        <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                    )}
                </div>

                {/* Content */}
                <div className="p-4 space-y-4">
                    <div>
                        <label className="text-xs text-gray-600 mb-1 block">
                            Số tiền hoa hồng áp dụng cho tất cả <span className="text-red-500">*</span>
                        </label>
                        <input
                            ref={moneyInputRef}
                            type="text"
                            placeholder="Nhập số tiền..."
                            value={formatMoneyDisplay(money)}
                            onChange={handleMoneyChange}
                            disabled={isUpdating}
                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 text-right font-medium disabled:bg-gray-100 disabled:text-gray-500"
                        />
                    </div>

                    {isUpdating && (
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs text-gray-600">
                                <span>Đang xử lý...</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-7 px-3 text-xs"
                        disabled={isUpdating}
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isUpdating}
                        className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {isUpdating ? 'Đang chạy...' : 'Cập nhật tất cả'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
