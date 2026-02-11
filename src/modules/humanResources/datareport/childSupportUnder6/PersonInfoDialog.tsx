import { useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useGetPersonInfo } from './hooks'
import { Loader2 } from 'lucide-react'

interface PersonInfoDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    personId: string | null
}

export default function PersonInfoDialog({ open, onOpenChange, personId }: PersonInfoDialogProps) {
    const { mutate, data: response, isPending, reset } = useGetPersonInfo()

    // Handle both array and object response
    const data = response?.data
        ? (Array.isArray(response.data) ? response.data[0] : response.data)
        : undefined

    useEffect(() => {
        if (open && personId) {
            mutate(personId)
        }
        if (!open) {
            reset()
        }
    }, [open, personId, mutate, reset])

    const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return 'N/A'
        try {
            const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/)
            if (match) {
                const [, year, month, day] = match
                if (year === '0001') return 'N/A'
                return `${day}/${month}/${year}`
            }
            const date = new Date(dateString)
            if (isNaN(date.getTime())) return 'N/A'
            if (date.getFullYear() <= 1) return 'N/A'
            const d = String(date.getDate()).padStart(2, '0')
            const m = String(date.getMonth() + 1).padStart(2, '0')
            const y = date.getFullYear()
            return `${d}/${m}/${y}`
        } catch {
            return 'N/A'
        }
    }

    const getGenderText = (value: string | undefined) => {
        if (value === undefined || value === null) return 'N/A'
        return value === '0' ? 'Nữ' : 'Nam'
    }

    const displayValue = (value: string | number | null | undefined) => {
        if (value === undefined || value === null || value === '') return 'N/A'
        return value
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Thông Tin Trợ Cấp Con Dưới 6 Tuổi</DialogTitle></VisuallyHidden>

                {/* Header */}
                <div className="flex items-center justify-between px-3 py-2 bg-blue-600">
                    <span className="text-xs font-medium text-white">Thông Tin Trợ Cấp Con Dưới 6 Tuổi</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-3 max-h-[70vh] overflow-y-auto">
                    {isPending ? (
                        <div className="flex items-center justify-center py-6">
                            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                            <span className="ml-2 text-xs text-gray-600">Đang tải...</span>
                        </div>
                    ) : data ? (
                        <div className="space-y-2.5">
                            {/* Row 1: Thông tin nhân viên + Đơn vị công tác */}
                            <div className="grid grid-cols-2 gap-2.5">
                                {/* Thông tin nhân viên */}
                                <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                                    <h3 className="text-[10px] font-bold mb-1.5 text-blue-700 uppercase border-b border-gray-200 pb-1">Thông Tin Nhân Viên</h3>
                                    <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Mã NV</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{displayValue(data.ma)}</div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Họ Tên</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white font-semibold text-gray-800">{displayValue(data.ten)}</div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Giới Tính</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{getGenderText(data.nV_GIOITINH)}</div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Ngày Ký HĐ</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{formatDate(data.ngaykyhd)}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Đơn vị công tác */}
                                <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                                    <h3 className="text-[10px] font-bold mb-1.5 text-green-700 uppercase border-b border-gray-200 pb-1">Đơn Vị Công Tác</h3>
                                    <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Đơn Vị</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{displayValue(data.donvi)}</div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Mã ĐV</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{displayValue(data.madv)}</div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Xưởng</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{displayValue(data.xuong)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Row 2: Thông tin con + Thời hạn hỗ trợ */}
                            <div className="grid grid-cols-3 gap-2.5">
                                {/* Thông tin con */}
                                <div className="col-span-2 border border-gray-200 rounded p-2 bg-gray-50/30">
                                    <h3 className="text-[10px] font-bold mb-1.5 text-orange-700 uppercase border-b border-gray-200 pb-1">Thông Tin Con</h3>
                                    <div className="grid grid-cols-3 gap-x-2 gap-y-1.5">
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Ngày Sinh</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{formatDate(data.ngaysanhcon)}</div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Tuổi</label>
                                            <div className="px-1.5 py-0.5 border border-orange-200 rounded text-[11px] bg-orange-50 font-semibold text-orange-700">{data.tuoi} tuổi</div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Số Con</label>
                                            <div className="px-1.5 py-0.5 border border-gray-200 rounded text-[11px] bg-white">{displayValue(data.socon)}</div>
                                        </div>
                                        <div className="col-span-3">
                                            <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Chi Tiết</label>
                                            <div className="px-1.5 py-1 border border-blue-200 rounded text-[10px] bg-blue-50 text-blue-800">{displayValue(data.noiDungSoCon)}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Thời hạn hỗ trợ */}
                                <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                                    <h3 className="text-[10px] font-bold mb-1.5 text-red-700 uppercase border-b border-gray-200 pb-1">Thời Hạn Hỗ Trợ</h3>
                                    <div>
                                        <label className="text-[9px] font-semibold text-gray-500 block mb-0.5">Ngày Hết Hạn</label>
                                        <div className="px-1.5 py-0.5 border border-red-200 rounded text-[11px] bg-red-50 font-semibold text-red-700">{formatDate(data.ngayHetHan)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center py-6 text-gray-500 text-xs">
                            Không tìm thấy thông tin
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-2.5 py-2 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-6 px-2.5 text-[11px]"
                    >
                        Đóng
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
