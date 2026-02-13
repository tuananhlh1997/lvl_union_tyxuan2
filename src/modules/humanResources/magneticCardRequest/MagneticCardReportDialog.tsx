import { Dialog, DialogContent } from '@/components/ui/dialog'
import { PDFViewer } from '@react-pdf/renderer'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { DialogTitle, DialogDescription } from '@radix-ui/react-dialog'
import { MagneticCardReport } from './MagneticCardReport'
import type { MagneticCardRequestItem } from './api'

interface MagneticCardReportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    data: MagneticCardRequestItem[]
    fromDate: string
    toDate: string
}

export default function MagneticCardReportDialog({
    open,
    onOpenChange,
    data,
    fromDate,
    toDate,
}: MagneticCardReportDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-7xl w-full h-[90vh] p-0">
                <VisuallyHidden>
                    <DialogTitle>Báo cáo</DialogTitle>
                    <DialogDescription>
                        Xem trước báo cáo thẻ từ
                    </DialogDescription>
                </VisuallyHidden>
                <PDFViewer width="100%" height="100%" className="w-full h-full rounded-md">
                    <MagneticCardReport data={data} fromDate={fromDate} toDate={toDate} />
                </PDFViewer>
            </DialogContent>
        </Dialog>
    )
}
