import { Dialog, DialogContent } from '@/components/ui/dialog'
import { PDFViewer } from '@react-pdf/renderer'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { DialogTitle, DialogDescription } from '@radix-ui/react-dialog'
import { TaxRegistrationReport } from './TaxRegistrationReport'
import type { TaxRegistrationBankCardItem } from './api'

interface TaxRegistrationReportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    data: TaxRegistrationBankCardItem[]
}

export default function TaxRegistrationReportDialog({
    open,
    onOpenChange,
    data,
}: TaxRegistrationReportDialogProps) {
    if (!open) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-7xl w-full h-[90vh] p-0">
                <VisuallyHidden>
                    <DialogTitle>Báo cáo đăng ký thuế</DialogTitle>
                    <DialogDescription>
                        Xem trước tờ khai đăng ký thuế
                    </DialogDescription>
                </VisuallyHidden>
                <PDFViewer width="100%" height="100%" className="w-full h-full rounded-md">
                    <TaxRegistrationReport data={data} />
                </PDFViewer>
            </DialogContent>
        </Dialog>
    )
}
