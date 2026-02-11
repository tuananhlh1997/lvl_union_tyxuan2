import { useState, useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateChildSupport } from './hooks'
import { DatePicker } from '@/components/ui/date_picker'
import type { ChildSupportPersonInfo } from './api'

interface UpdateChildSupportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: (updatedItem: ChildSupportPersonInfo) => void
    item: ChildSupportPersonInfo | null
}

export default function UpdateChildSupportDialog({ open, onOpenChange, onSuccess, item }: UpdateChildSupportDialogProps) {
    const { toast } = useToast()
    const updateMutation = useUpdateChildSupport()

    // Get current date in YYYY-MM-DD format
    const getCurrentDate = () => {
        const now = new Date()
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    }

    const [formData, setFormData] = useState({
        ngaysanhcon: '',
        ngayhethantc: '',
        ngaynhaptc: getCurrentDate(),
        is_Twin: false,
        number_Twin: 0, // This is socon
        reMark: '',
    })

    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        if (open && item) {
            setFormData({
                ngaysanhcon: item.date_Born_Baby ? item.date_Born_Baby.split('T')[0] : '',
                ngayhethantc: item.expiration_Date ? item.expiration_Date.split('T')[0] : '',
                ngaynhaptc: getCurrentDate(), // Mặc định ngày hiện tại hoặc có thể lấy từ item nếu có
                is_Twin: item.chK_SANHDOI,
                number_Twin: item.socon || 0,
                reMark: item.remark || '',
            })
            setFieldErrors({})
            updateMutation.reset()
        }
    }, [open, item])

    // Auto calculate expiration date when birth date changes (birth date + 6 years)
    useEffect(() => {
        if (formData.ngaysanhcon) {
            const birthDate = new Date(formData.ngaysanhcon)
            birthDate.setFullYear(birthDate.getFullYear() + 6)
            const expirationDate = `${birthDate.getFullYear()}-${String(birthDate.getMonth() + 1).padStart(2, '0')}-${String(birthDate.getDate()).padStart(2, '0')}`
            setFormData(prev => ({ ...prev, ngayhethantc: expirationDate }))
        }
    }, [formData.ngaysanhcon])


    const formatDateDisplay = (dateString: string) => {
        if (!dateString) return ''
        const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/)
        if (match) {
            const [, year, month, day] = match
            return `${day}/${month}/${year}`
        }
        return dateString
    }

    const validateForm = () => {
        const errors: Record<string, string> = {}
        if (!formData.ngaysanhcon) errors.ngaysanhcon = 'Vui lòng chọn ngày sinh con'
        setFieldErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm() || !item) return

        try {
            const payload = {
                ngaysanhcon: formData.ngaysanhcon ? new Date(formData.ngaysanhcon).toISOString() : '',
                ngayhethantc: formData.ngayhethantc ? new Date(formData.ngayhethantc).toISOString() : '',
                ngaynhaptc: formData.ngaynhaptc ? new Date(formData.ngaynhaptc).toISOString() : '',
                is_Twin: formData.is_Twin,
                number_Twin: formData.is_Twin ? formData.number_Twin : (formData.number_Twin || 1), // Default to 1 if not twin
                reMark: formData.reMark,
            }

            const result = await updateMutation.mutateAsync({
                personId: item.person_ID,
                data: payload
            })

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: 'Cập nhật trợ cấp thành công',
                    variant: 'success',
                })

                // Construct updated item for local update
                const newItem: ChildSupportPersonInfo = {
                    ...item,
                    date_Born_Baby: formData.ngaysanhcon ? new Date(formData.ngaysanhcon).toISOString() : item.date_Born_Baby,
                    expiration_Date: formData.ngayhethantc ? new Date(formData.ngayhethantc).toISOString() : item.expiration_Date,
                    chK_SANHDOI: formData.is_Twin,
                    socon: formData.is_Twin ? formData.number_Twin : 1, // Logic: if twin, use number_Twin, else default 1
                    remark: formData.reMark,
                    // Recalculate age roughly if needed, or leave as is
                }

                onOpenChange(false)
                onSuccess?.(newItem)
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
                description: err?.response?.data?.messageVi || err?.response?.data?.message || 'Cập nhật thất bại',
                variant: 'destructive',
            })
        }
    }

    if (!item) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Cập nhật Trợ Cấp Con Dưới 6 Tuổi</DialogTitle></VisuallyHidden>

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
                    <span className="text-sm font-medium text-white">Cập nhật thông tin - {item.person_Name} ({item.person_ID})</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                    {/* Readonly Info */}
                    <div className="grid grid-cols-[120px_1fr_1fr] gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Số Thẻ</label>
                            <div className="px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-700 min-h-[34px]">
                                {item.person_ID}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Họ Tên</label>
                            <div className="px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-700 min-h-[34px]">
                                {item.person_Name}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Đơn Vị</label>
                            <div className="px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-700 min-h-[34px]">
                                {item.department_Current}
                            </div>
                        </div>
                    </div>

                    {/* Main Info Row: Dates + Twin */}
                    <div className="grid grid-cols-4 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">
                                Ngày Sinh Con <span className="text-red-500">*</span>
                            </label>
                            <DatePicker
                                value={formData.ngaysanhcon}
                                onValueChange={(val) => {
                                    setFormData({ ...formData, ngaysanhcon: val })
                                    if (fieldErrors.ngaysanhcon) setFieldErrors({ ...fieldErrors, ngaysanhcon: '' })
                                }}
                                placeholder="Chọn ngày"
                            />
                            {fieldErrors.ngaysanhcon && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.ngaysanhcon}</p>}
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Sinh Đôi</label>
                            <div className="flex items-center gap-2 h-10">
                                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded px-2.5 h-full">
                                    <input
                                        type="checkbox"
                                        id="is_Twin_Update"
                                        checked={formData.is_Twin}
                                        onChange={(e) => setFormData({ ...formData, is_Twin: e.target.checked, number_Twin: e.target.checked ? (item.socon > 1 ? item.socon : 2) : 0 })}
                                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor="is_Twin_Update" className="text-sm text-gray-700 cursor-pointer select-none">
                                        Có
                                    </label>
                                </div>

                                {formData.is_Twin && (
                                    <input
                                        type="number"
                                        min={0}
                                        placeholder="SL"
                                        value={formData.number_Twin}
                                        onChange={(e) => setFormData({ ...formData, number_Twin: parseInt(e.target.value) || 0 })}
                                        className="w-16 h-full px-2 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
                                    />
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Ngày Hết Hạn TC</label>
                            <div className="px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-700 h-10 flex items-center">
                                {formData.ngayhethantc ? formatDateDisplay(formData.ngayhethantc) : <span className="text-gray-400">Tự động tính</span>}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Ngày Nhập TC</label>
                            <div className="px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-700 h-10 flex items-center">
                                {formatDateDisplay(formData.ngaynhaptc)}
                            </div>
                        </div>
                    </div>

                    {/* Remark */}
                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Ghi Chú</label>
                        <textarea
                            value={formData.reMark}
                            onChange={(e) => setFormData({ ...formData, reMark: e.target.value })}
                            placeholder="Nhập ghi chú (không bắt buộc)"
                            rows={3}
                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 resize-none"
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-4 py-3 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 px-3 text-xs"
                        disabled={updateMutation.isPending}
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={updateMutation.isPending}
                        className="h-8 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
