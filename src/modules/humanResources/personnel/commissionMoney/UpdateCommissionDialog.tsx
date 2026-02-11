import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateCommissionMoney } from './hooks'
import type { CommissionMoneyItem } from './api'

interface UpdateCommissionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    item: CommissionMoneyItem | null
    yearmonth: string
    onSuccess: (updatedMoney: number) => void
}

export default function UpdateCommissionDialog({ open, onOpenChange, item, yearmonth, onSuccess }: UpdateCommissionDialogProps) {
    const { toast } = useToast()
    const updateMutation = useUpdateCommissionMoney()
    const [money, setMoney] = useState<string>('0')
    const moneyInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (open && item) {
            setMoney(item.commission_Money?.toString() || '0')
            updateMutation.reset()
            setTimeout(() => moneyInputRef.current?.focus(), 0)
        }
    }, [open, item])

    const formatMoneyDisplay = (value: string) => {
        // Remove non-digits
        const numStr = value.replace(/\D/g, '')
        if (!numStr) return ''
        return new Intl.NumberFormat('vi-VN').format(parseInt(numStr))
    }

    const handleMoneyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        // Allow empty string
        if (val === '') {
            setMoney('')
            return
        }
        // Remove formatting characters to parse
        const rawValue = val.replace(/[.,]/g, '')
        if (!/^\d+$/.test(rawValue)) return // Only allow digits

        setMoney(rawValue)
    }

    const handleSubmit = async () => {
        if (!item) return

        const amount = parseInt(money.replace(/[.,]/g, '') || '0')

        try {
            const dateStr = yearmonth + '-01'
            const isoDate = new Date(dateStr).toISOString()

            const payload = {
                nguoiGT: item.stNguoiGT,
                nguoiDuocGT: item.stNguoiDuocGT,
                tien: amount,
                yearmonth: isoDate
            }

            const result = await updateMutation.mutateAsync(payload)

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: 'Cập nhật tiền hoa hồng thành công',
                    variant: 'success',
                })
                onSuccess(amount)
                onOpenChange(false)
            } else {
                toast({
                    title: 'Lỗi',
                    description: result.messageVi || result.message || 'Cập nhật thất bại',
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Cập nhật tiền hoa hồng</DialogTitle></VisuallyHidden>
                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
                    <span className="text-sm font-medium text-white">Cập nhật tiền hoa hồng</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Form - Compact */}
                <div className="p-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">Mã NV Giới Thiệu</label>
                            <input
                                type="text"
                                value={item.stNguoiGT}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
                            />
                        </div>

                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">Người Giới Thiệu</label>
                            <input
                                type="text"
                                value={item.tenNguoiGT}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">Mã NV Được GT</label>
                            <input
                                type="text"
                                value={item.stNguoiDuocGT}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
                            />
                        </div>

                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">Người Được Giới Thiệu</label>
                            <input
                                type="text"
                                value={item.tenNguoiDuocGT}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-600 mb-1 block">
                            Số tiền hoa hồng <span className="text-red-500">*</span>
                        </label>
                        <input
                            ref={moneyInputRef}
                            type="text"
                            placeholder="Nhập số tiền..."
                            value={formatMoneyDisplay(money)}
                            onChange={handleMoneyChange}
                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 text-right font-medium"
                        />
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
                        onClick={handleSubmit}
                        disabled={updateMutation.isPending}
                        className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
