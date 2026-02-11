import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { childSupportUnder6API, type NotDateBornBabyItem } from './api'
import { Loader2, Search } from 'lucide-react'
import { MonthPicker } from '@/components/ui/month_picker'

interface NotDateBornBabyDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export default function NotDateBornBabyDialog({ open, onOpenChange }: NotDateBornBabyDialogProps) {
    const { toast } = useToast()
    const [isLoading, setIsLoading] = useState(false)
    const [data, setData] = useState<NotDateBornBabyItem[]>([])
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))

    const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
    }

    const handleSearch = async () => {
        setIsLoading(true)
        try {
            const monthDate = new Date(selectedMonth + '-01')
            const response = await childSupportUnder6API.getNotDateBornBaby({
                thangnam: monthDate.toISOString()
            })

            if (response.success) {
                setData(response.data || [])
            } else {
                toast({
                    title: 'Lỗi',
                    description: response.message || 'Không thể tải dữ liệu',
                    variant: 'destructive'
                })
            }
        } catch (error: any) {
            toast({
                title: 'Lỗi',
                description: error.response?.data?.message || error.message || 'Có lỗi xảy ra',
                variant: 'destructive'
            })
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (open) {
            setData([])
            handleSearch()
        }
    }, [open])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-[900px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden"
                style={{ height: '500px' }}
                aria-describedby={undefined}
            >
                <VisuallyHidden><DialogTitle>Danh sách chưa có ngày sinh con</DialogTitle></VisuallyHidden>

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-orange-500">
                    <span className="text-sm font-medium text-white">Danh sách chưa có ngày sinh con</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-3" style={{ height: 'calc(123% - 90px)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    {/* Search controls */}
                    <div className="flex gap-2 items-center mb-3">
                        <div className="w-36">
                            <MonthPicker
                                value={selectedMonth}
                                onValueChange={setSelectedMonth}
                                placeholder="Chọn tháng"
                            />
                        </div>
                        <Button
                            size="sm"
                            onClick={handleSearch}
                            disabled={isLoading}
                            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                        >
                            <Search className="w-3.5 h-3.5 mr-1" />
                            {isLoading ? 'Đang tìm...' : 'Tìm kiếm'}
                        </Button>
                        <span className="text-xs text-gray-500 ml-auto">
                            Tổng: <span className="font-medium text-orange-600">{data.length}</span> nhân viên
                        </span>
                    </div>

                    {/* Data table */}
                    <div style={{ flex: 1, overflow: 'auto', border: '1px solid #e5e7eb', borderRadius: '6px' }}>
                        {isLoading ? (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                            </div>
                        ) : data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                <p className="text-sm">Không có dữ liệu</p>
                            </div>
                        ) : (
                            <table className="w-full text-xs">
                                <thead className="bg-gray-100 sticky top-0">
                                    <tr>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b w-12">STT</th>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Mã NV</th>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Họ Tên</th>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Đơn Vị</th>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Ngày Vào</th>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Từ Ngày</th>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Đến Ngày</th>
                                        <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Ghi Chú</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.map((item, index) => (
                                        <tr key={item.person_Serial_Key} className="hover:bg-gray-50 border-b border-gray-100">
                                            <td className="px-2 py-1.5 text-center text-gray-500">{index + 1}</td>
                                            <td className="px-2 py-1.5 font-medium text-blue-600">{item.person_Serial_Key}</td>
                                            <td className="px-2 py-1.5 font-medium">{item.person_Name}</td>
                                            <td className="px-2 py-1.5 text-gray-600">{item.department_Current}</td>
                                            <td className="px-2 py-1.5">{formatDate(item.date_Come_In)}</td>
                                            <td className="px-2 py-1.5">{formatDate(item.from_Date)}</td>
                                            <td className="px-2 py-1.5">{formatDate(item.to_Date)}</td>
                                            <td className="px-2 py-1.5 text-gray-500">{item.ghichu}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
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
                        Đóng
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
