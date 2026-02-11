import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { childSupportUnder6API, type ChildSupportPersonInfo } from './api'

interface DeleteChildSupportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: (item: ChildSupportPersonInfo) => void
    data: ChildSupportPersonInfo | null
}

export default function DeleteChildSupportDialog({ open, onOpenChange, onSuccess, data }: DeleteChildSupportDialogProps) {
    const { toast } = useToast()
    const [isDeleting, setIsDeleting] = useState(false)

    const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
    }

    const handleDelete = async () => {
        if (!data) return

        setIsDeleting(true)
        try {
            const response = await childSupportUnder6API.delete({
                sothe: data.person_ID,
                ngaysanhcon: data.date_Born_Baby
            })

            if (response.success) {
                toast({
                    title: 'Thành công',
                    description: 'Đã xóa trợ cấp thành công',
                    variant: 'success',
                })
                onOpenChange(false)
                onSuccess(data)
            } else {
                toast({
                    title: 'Lỗi',
                    description: response.message || 'Không thể xóa trợ cấp',
                    variant: 'destructive',
                })
            }
        } catch (err) {
            const errorMsg = (err as any)?.response?.data?.messageVi ||
                (err as any)?.response?.data?.message ||
                'Có lỗi xảy ra khi xóa'
            toast({
                title: 'Lỗi',
                description: errorMsg,
                variant: 'destructive',
            })
        } finally {
            setIsDeleting(false)
        }
    }

    if (!data) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[320px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Xác nhận xóa</DialogTitle></VisuallyHidden>
                {/* Content - Compact */}
                <div className="p-4 text-center">
                    <h3 className="text-sm font-semibold text-gray-800 mb-1">Xác nhận xóa trợ cấp?</h3>
                    <p className="text-xs text-gray-500">Bạn có chắc muốn xóa trợ cấp này không?</p>
                    <div className="mt-3 text-left bg-gray-50 rounded-lg p-2 text-xs space-y-1">
                        <p><span className="text-gray-500">Mã NV:</span> <span className="font-medium text-gray-800">{data.person_ID}</span></p>
                        <p><span className="text-gray-500">Họ tên:</span> <span className="font-medium text-red-600">{data.person_Name}</span></p>
                        <p><span className="text-gray-500">Ngày sinh con:</span> <span className="font-medium text-gray-800">{formatDate(data.date_Born_Baby)}</span></p>
                    </div>
                </div>

                {/* Actions - Compact */}
                <div className="flex gap-2 px-4 pb-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={isDeleting}
                        className="flex-1 h-8 text-xs"
                    >
                        Hủy
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
                    >
                        {isDeleting ? 'Đang xóa...' : 'Xóa'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
