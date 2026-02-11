import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date_picker'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useCreateStatistics } from './hooks'
import { useToast } from '@/components/ui/use-toast'

interface GetStatisticsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
}

export default function GetStatisticsDialog({ open, onOpenChange, onSuccess }: GetStatisticsDialogProps) {
    const { toast } = useToast()
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
    const createMutation = useCreateStatistics()

    const handleCreate = async () => {
        try {
            const dateObj = new Date(selectedDate);
            const isoDate = dateObj.toISOString();

            await createMutation.mutateAsync({
                ngayLayDL: isoDate
            })

            toast({
                title: 'Thành công',
                description: 'Lấy dữ liệu thành công',
                variant: 'success',
            })
            onSuccess()
            onOpenChange(false)
        } catch (error: any) {
            toast({
                title: 'Lỗi',
                description: error?.response?.data?.message || 'Lấy dữ liệu thất bại',
                variant: 'destructive',
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Lấy Dữ Liệu Thống Kê</DialogTitle></VisuallyHidden>

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
                    <span className="text-sm font-medium text-white">Lấy Dữ Liệu Thống Kê</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                    <div className="grid grid-cols-[120px_1fr] gap-3 items-center">
                        <label className="text-xs font-semibold text-gray-700">
                            Ngày Lấy Dữ Liệu <span className="text-red-500">*</span>
                        </label>
                        <div>
                            <DatePicker
                                value={selectedDate}
                                onValueChange={setSelectedDate}
                                placeholder="Chọn ngày..."
                                className="h-9 text-sm w-full"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-4 py-3 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 px-3 text-xs"
                        disabled={createMutation.isPending}
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleCreate}
                        disabled={createMutation.isPending}
                        className="h-8 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {createMutation.isPending ? (
                            <>
                                <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                                Đang xử lý...
                            </>
                        ) : (
                            'Lấy dữ liệu'
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
