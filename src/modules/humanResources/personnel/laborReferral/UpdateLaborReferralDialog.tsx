import { useState, useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateLaborReferral, useGetReferralPersonDetails } from './hooks'
import { useDebounce } from '@/shared/hooks'
import { DatePicker } from '@/components/ui/date_picker'
import type { LaborReferralItem } from './api'

interface UpdateLaborReferralDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: (item?: LaborReferralItem) => void
    item: LaborReferralItem | null
}

export default function UpdateLaborReferralDialog({ open, onOpenChange, onSuccess, item }: UpdateLaborReferralDialogProps) {
    const { toast } = useToast()
    const updateMutation = useUpdateLaborReferral()

    const [formData, setFormData] = useState({
        person_ID_Referral: '',
        workmanship_Results: '',
        skilled_Process: '',
        wish: '',
        input_Date: '',
    })

    const debouncedReferralId = useDebounce(formData.person_ID_Referral, 500)
    const { data: referralPerson, isLoading: isLoadingReferral } = useGetReferralPersonDetails(debouncedReferralId)

    const [originalDate, setOriginalDate] = useState('')

    useEffect(() => {
        if (open && item) {
            // item.ngayvao format handling
            const dateStr = item.ngayvao ? item.ngayvao.split('T')[0] : new Date().toISOString().slice(0, 10)

            setFormData({
                person_ID_Referral: item.sothE_GIOITHIEU || '',
                workmanship_Results: item.ketqua || '',
                skilled_Process: item.congdoan || '',
                wish: item.nguyenvong || '',
                input_Date: dateStr,
            })
            setOriginalDate(dateStr)
            updateMutation.reset()
        }
    }, [open, item])

    const handleSubmit = async () => {
        if (!item) return
        if (!formData.person_ID_Referral.trim()) {
            toast({ title: 'Lỗi', description: 'Vui lòng nhập Mã NV Giới Thiệu', variant: 'destructive' })
            return
        }

        try {
            const payload = {
                person_ID_Referral: formData.person_ID_Referral,
                workmanship_Results: formData.workmanship_Results,
                skilled_Process: formData.skilled_Process,
                wish: formData.wish,
                input_Date: new Date(formData.input_Date).toISOString(),
                month_Year: new Date(formData.input_Date.slice(0, 7) + '-01').toISOString(),
                person_ID: item.sothe
            }

            const result: any = await updateMutation.mutateAsync(payload)

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: 'Cập nhật thành công',
                    variant: 'success',
                })

                const updatedItem: LaborReferralItem = {
                    ...item,
                    sothE_GIOITHIEU: formData.person_ID_Referral,
                    hoteN_GIOITHIEU: referralPerson?.data ? referralPerson.data.person_Name : (formData.person_ID_Referral === item.sothE_GIOITHIEU ? item.hoteN_GIOITHIEU : ''),
                    donvI_GIOITHIEU: referralPerson?.data ? referralPerson.data.department_Current : (formData.person_ID_Referral === item.sothE_GIOITHIEU ? item.donvI_GIOITHIEU : ''),
                    ketqua: formData.workmanship_Results,
                    congdoan: formData.skilled_Process,
                    nguyenvong: formData.wish,
                    ngayvao: formData.input_Date + 'T00:00:00' // Approximation for display
                }

                onOpenChange(false)
                onSuccess?.(updatedItem)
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
                description: err?.response?.data?.messageVi || 'Cập nhật thất bại',
                variant: 'destructive',
            })
        }
    }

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
            <DialogContent className="sm:max-w-2xl p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Cập Nhật Lao Động Giới Thiệu</DialogTitle></VisuallyHidden>

                <div className="flex items-center justify-between px-4 py-3 bg-blue-600">
                    <span className="text-sm font-medium text-white">Cập Nhật Lao Động Giới Thiệu</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                <div className="p-4 space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Mã NV</label>
                            <input
                                type="text"
                                value={item?.sothe || ''}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 bg-gray-100 rounded text-gray-600"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Họ Tên</label>
                            <input
                                type="text"
                                value={item?.hoten || ''}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 bg-gray-100 rounded text-gray-600"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Ngày Vào</label>
                            <input
                                type="text"
                                value={item?.ngayvao ? formatDate(item.ngayvao) : ''}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 bg-gray-100 rounded text-gray-600"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Mã NV Giới Thiệu <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formData.person_ID_Referral}
                                onChange={(e) => setFormData({ ...formData, person_ID_Referral: e.target.value })}
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="Nhập mã NV GT"
                            />
                            {isLoadingReferral && <div className="text-[10px] text-gray-500 mt-1">Đang tìm...</div>}
                            {referralPerson?.data && (
                                <div className="text-[11px] text-blue-600 mt-1 font-medium truncate" title={`${referralPerson.data.person_Name} - ${referralPerson.data.department_Current}`}>
                                    {referralPerson.data.person_Name} - {referralPerson.data.department_Current}
                                </div>
                            )}
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Ngày Vào (Cập nhật)</label>
                            <DatePicker
                                value={formData.input_Date}
                                onValueChange={(val) => setFormData({ ...formData, input_Date: val })}
                                placeholder="YYYY-MM-DD"
                                className="w-full [&>input]:h-[34px] [&>input]:text-sm [&>input]:pl-2.5 [&>input]:py-1.5"
                            />
                        </div>
                    </div>



                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Kết Quả Tay Nghề</label>
                        <select
                            value={formData.workmanship_Results}
                            onChange={(e) => setFormData({ ...formData, workmanship_Results: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                        >
                            <option value="">-- Chọn kết quả --</option>
                            <option value="Không đạt">Không đạt</option>
                            <option value="Tiêu chuẩn 1">Tiêu chuẩn 1</option>
                            <option value="Tiêu chuẩn 2">Tiêu chuẩn 2</option>
                            <option value="Tiêu chuẩn 3">Tiêu chuẩn 3</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Công Đoạn</label>
                        <select
                            value={formData.skilled_Process}
                            onChange={(e) => setFormData({ ...formData, skilled_Process: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                        >
                            <option value="">-- Chọn công đoạn --</option>
                            <option value="Vận hành máy may">Vận hành máy may</option>
                            <option value="Dán đế">Dán đế</option>
                            <option value="Phết keo đế và mũ giầy">Phết keo đế và mũ giầy</option>
                            <option value="Gò mũi">Gò mũi</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Nguyện Vọng</label>
                        <input
                            type="text"
                            value={formData.wish}
                            onChange={(e) => setFormData({ ...formData, wish: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2 px-4 py-3 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 px-3 text-xs"
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        className="h-8 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
