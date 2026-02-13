import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { Loader2 } from 'lucide-react'
import { useUpdateTaxBankNumberDetail, useSaveUpdateTaxBankNumber } from './hooks'
import type { UpdateTaxBankNumberItem } from './api'

interface UpdateTaxBankNumberDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    item: UpdateTaxBankNumberItem
    onSuccess?: (item: UpdateTaxBankNumberItem) => void
}

export default function UpdateTaxBankNumberDialog({
    open,
    onOpenChange,
    item,
    onSuccess
}: UpdateTaxBankNumberDialogProps) {
    const { toast } = useToast()
    const { data: detailData, isLoading: isLoadingDetail } = useUpdateTaxBankNumberDetail(item.person_id, open)
    const saveMutation = useSaveUpdateTaxBankNumber()

    const [taxCode, setTaxCode] = useState('')
    const [bankNumber, setBankNumber] = useState('')

    // Initialize form with data when loaded
    useEffect(() => {
        if (detailData) {
            setTaxCode(detailData.tax_code || '')
            setBankNumber(detailData.bank_number || detailData.identification || '')
        } else if (item) {
            setTaxCode(item.tax_code || '')
            setBankNumber(item.bank_number || '')
        }
    }, [detailData, item])

    const handleSave = async () => {
        try {
            await saveMutation.mutateAsync({
                id: item.person_id,
                data: {
                    id: detailData?.id || item.id,
                    tax_code: taxCode,
                    bank_number: bankNumber
                }
            })

            const updatedItem = {
                ...item,
                tax_code: taxCode,
                bank_number: bankNumber,
                id: detailData?.id || item.id
            }

            toast({
                title: 'Thành công',
                description: 'Cập nhật thông tin thành công',
                variant: 'success',
            })
            onOpenChange(false)
            onSuccess?.(updatedItem)
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.message || 'Có lỗi xảy ra khi lưu',
                variant: 'destructive',
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[600px] max-h-[90vh] p-0 flex flex-col gap-0 border-0 shadow-lg rounded-lg overflow-hidden" onEscapeKeyDown={() => onOpenChange(false)}>
                <VisuallyHidden>
                    <DialogHeader>
                        <DialogTitle>Cập nhật thông tin Thuế & Ngân hàng</DialogTitle>
                        <DialogDescription>Cập nhật thông tin Thuế & Ngân hàng</DialogDescription>
                    </DialogHeader>
                </VisuallyHidden>

                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
                    <span className="text-sm font-medium text-white">Cập nhật thông tin Thuế & Ngân hàng</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                    {isLoadingDetail ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {/* Thông tin nhân viên */}
                            <div className="p-2 border rounded bg-gray-50/50 border-gray-200">
                                <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase">Thông tin nhân viên</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-xs font-medium block mb-0.5 text-gray-700">Mã NV</label>
                                        <input
                                            type="text"
                                            value={detailData?.person_id || item.person_id}
                                            disabled
                                            className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium block mb-0.5 text-gray-700">Họ tên</label>
                                        <input
                                            type="text"
                                            value={detailData?.person_name || item.person_name}
                                            disabled
                                            className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-xs font-medium block mb-0.5 text-gray-700">Đơn vị</label>
                                        <input
                                            type="text"
                                            value={detailData?.department_Current || item.department_Current}
                                            disabled
                                            className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium block mb-0.5 text-gray-700">CCCD</label>
                                        <input
                                            type="text"
                                            value={detailData?.cccd || item.cccd || ''}
                                            disabled
                                            className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium block mb-0.5 text-gray-700">CMND</label>
                                        <input
                                            type="text"
                                            value={detailData?.id || item.id || ''}
                                            disabled
                                            className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Thông tin cập nhật */}
                            <div className="p-2 border rounded bg-gray-50/50 border-gray-200">
                                <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase">Thông tin cập nhật</h3>
                                <div className="grid grid-cols-1 gap-2">
                                    <div>
                                        <label className="text-xs font-medium block mb-0.5 text-gray-700">Mã số thuế</label>
                                        <input
                                            type="text"
                                            value={taxCode}
                                            onChange={(e) => setTaxCode(e.target.value)}
                                            placeholder="Nhập mã số thuế"
                                            className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 border-gray-300"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium block mb-0.5 text-gray-700">Số tài khoản ngân hàng</label>
                                        <input
                                            type="text"
                                            value={bankNumber}
                                            onChange={(e) => setBankNumber(e.target.value)}
                                            placeholder="Nhập số tài khoản"
                                            className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 border-gray-300"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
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
                        onClick={handleSave}
                        disabled={saveMutation.isPending || isLoadingDetail}
                        className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {saveMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
