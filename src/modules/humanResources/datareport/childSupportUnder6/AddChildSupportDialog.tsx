import { useState, useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useAddChildSupport, useGetPersonInfo } from './hooks'
import { DatePicker } from '@/components/ui/date_picker'
import { Loader2 } from 'lucide-react'
import type { ChildSupportPersonInfo } from './api'

interface AddChildSupportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: (newItem: ChildSupportPersonInfo) => void
}

export default function AddChildSupportDialog({ open, onOpenChange, onSuccess }: AddChildSupportDialogProps) {
    const { toast } = useToast()
    const addMutation = useAddChildSupport()
    const getPersonInfoMutation = useGetPersonInfo()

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
        number_Twin: 0,
        reMark: '',
        sothe: '',
    })

    const [personInfo, setPersonInfo] = useState<{ ten: string; donvi: string } | null>(null)
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        if (open) {
            // Reset form when dialog opens
            setFormData({
                ngaysanhcon: '',
                ngayhethantc: '',
                ngaynhaptc: getCurrentDate(),
                is_Twin: false,
                number_Twin: 0,
                reMark: '',
                sothe: '',
            })
            setPersonInfo(null)
            setFieldErrors({})
            addMutation.reset()
            getPersonInfoMutation.reset()
        }
    }, [open])

    // Auto calculate expiration date when birth date changes (birth date + 6 years)
    useEffect(() => {
        if (formData.ngaysanhcon) {
            const birthDate = new Date(formData.ngaysanhcon)
            birthDate.setFullYear(birthDate.getFullYear() + 6)
            const expirationDate = `${birthDate.getFullYear()}-${String(birthDate.getMonth() + 1).padStart(2, '0')}-${String(birthDate.getDate()).padStart(2, '0')}`
            setFormData(prev => ({ ...prev, ngayhethantc: expirationDate }))
        }
    }, [formData.ngaysanhcon])

    // Fetch person info when sothe changes
    const handleSotheSearch = async () => {
        if (formData.sothe.trim()) {
            try {
                const result = await getPersonInfoMutation.mutateAsync(formData.sothe.trim())
                if (result.success && result.data) {
                    // Handle both array and object response
                    const person = Array.isArray(result.data) ? result.data[0] : result.data
                    if (person) {
                        setPersonInfo({
                            ten: person.ten || '',
                            donvi: person.donvi || '',
                        })
                        setFieldErrors(prev => ({ ...prev, sothe: '' }))
                    } else {
                        setPersonInfo(null)
                        setFieldErrors(prev => ({ ...prev, sothe: 'Không tìm thấy nhân viên' }))
                    }
                } else {
                    setPersonInfo(null)
                    setFieldErrors(prev => ({ ...prev, sothe: 'Không tìm thấy nhân viên' }))
                }
            } catch (err) {
                setPersonInfo(null)
                setFieldErrors(prev => ({ ...prev, sothe: 'Không tìm thấy nhân viên' }))
            }
        } else {
            setPersonInfo(null)
        }
    }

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
        if (!formData.sothe.trim()) errors.sothe = 'Vui lòng nhập số thẻ'
        else if (!personInfo) errors.sothe = 'Số thẻ không hợp lệ'
        if (!formData.ngaysanhcon) errors.ngaysanhcon = 'Vui lòng chọn ngày sinh con'
        setFieldErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm()) return

        try {
            const payload = {
                ngaysanhcon: formData.ngaysanhcon ? new Date(formData.ngaysanhcon).toISOString() : '',
                ngayhethantc: formData.ngayhethantc ? new Date(formData.ngayhethantc).toISOString() : '',
                ngaynhaptc: formData.ngaynhaptc ? new Date(formData.ngaynhaptc).toISOString() : '',
                is_Twin: formData.is_Twin,
                number_Twin: formData.is_Twin ? formData.number_Twin : 0,
                reMark: formData.reMark,
                sothe: formData.sothe,
            }

            const result = await addMutation.mutateAsync(payload)

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: 'Thêm trợ cấp con dưới 6 tuổi thành công',
                    variant: 'success',
                })

                // Construct new item for local update (Optimistic UI)
                const newItem: ChildSupportPersonInfo = {
                    person_ID: formData.sothe,
                    person_Name: personInfo?.ten || '',
                    department_Current: personInfo?.donvi || '',
                    date_Born_Baby: formData.ngaysanhcon ? new Date(formData.ngaysanhcon).toISOString() : '',
                    expiration_Date: formData.ngayhethantc ? new Date(formData.ngayhethantc).toISOString() : '',
                    date_Come_In: '', // API does not return this, so we leave it empty or default
                    start_Date: '', // API does not return this
                    chK_SANHDOI: formData.is_Twin,
                    socon: formData.is_Twin ? formData.number_Twin : 1,
                    remark: formData.reMark,
                    // Default values for fields not available in form
                    ngay: new Date().getDate(),
                    thangnam: `${new Date().getMonth() + 1}/${new Date().getFullYear()}`,
                    nV_GIOITINH: '',
                    factory: '',
                    tuoi: 0,
                    thangtuoi: 0,
                    sotientc: 0,
                }

                onOpenChange(false)
                onSuccess?.(newItem)
            } else {
                toast({
                    title: 'Lỗi',
                    description: result.messageVi || result.message || 'Thêm thất bại',
                    variant: 'destructive',
                })
            }
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.response?.data?.messageVi || err?.response?.data?.message || 'Thêm thất bại',
                variant: 'destructive',
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Thêm Trợ Cấp Con Dưới 6 Tuổi</DialogTitle></VisuallyHidden>

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
                    <span className="text-sm font-medium text-white">Thêm Trợ Cấp Con Dưới 6 Tuổi</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                    {/* Số thẻ + Person Info */}
                    <div className="grid grid-cols-[120px_1fr_1fr] gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">
                                Số Thẻ <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={formData.sothe}
                                    onChange={(e) => {
                                        setFormData({ ...formData, sothe: e.target.value })
                                        setPersonInfo(null)
                                        if (fieldErrors.sothe) setFieldErrors({ ...fieldErrors, sothe: '' })
                                    }}
                                    onBlur={handleSotheSearch}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault()
                                            handleSotheSearch()
                                        }
                                    }}
                                    placeholder="Nhập số thẻ"
                                    className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.sothe
                                        ? 'border-red-300 focus:ring-red-200 bg-red-50'
                                        : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                                        }`}
                                />
                                {getPersonInfoMutation.isPending && (
                                    <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-blue-600" />
                                )}
                            </div>
                            {fieldErrors.sothe && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.sothe}</p>}
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Họ Tên</label>
                            <div className="px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-700 min-h-[34px]">
                                {personInfo?.ten || <span className="text-gray-400">--</span>}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Đơn Vị</label>
                            <div className="px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-700 min-h-[34px]">
                                {personInfo?.donvi || <span className="text-gray-400">--</span>}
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
                                        id="is_Twin_Add"
                                        checked={formData.is_Twin}
                                        onChange={(e) => setFormData({ ...formData, is_Twin: e.target.checked, number_Twin: e.target.checked ? 2 : 0 })}
                                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor="is_Twin_Add" className="text-sm text-gray-700 cursor-pointer select-none">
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
                        disabled={addMutation.isPending}
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={addMutation.isPending || !personInfo}
                        className="h-8 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {addMutation.isPending ? 'Đang thêm...' : 'Thêm'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
