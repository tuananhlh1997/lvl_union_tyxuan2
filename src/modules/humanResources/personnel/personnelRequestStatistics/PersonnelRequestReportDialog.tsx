import { Dialog, DialogContent } from '@/components/ui/dialog'
import { PDFViewer } from '@react-pdf/renderer'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { DialogTitle, DialogDescription } from '@radix-ui/react-dialog'
import { PersonnelRequestReport } from './PersonnelRequestReport'
import type { StatReqAddPersonnelItem } from './api'

interface PersonnelRequestReportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    data: StatReqAddPersonnelItem[]
}

export default function PersonnelRequestReportDialog({
    open,
    onOpenChange,
    data,
}: PersonnelRequestReportDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-7xl w-full h-[90vh] p-0">
                <VisuallyHidden>
                    <DialogTitle>Báo cáo đề nghị nhân sự</DialogTitle>
                    <DialogDescription>
                        Xem trước báo cáo đề nghị nhân sự
                    </DialogDescription>
                </VisuallyHidden>
                <PDFViewer width="100%" height="100%" className="w-full h-full rounded-md">
                    <PersonnelRequestReport data={data} />
                </PDFViewer>
            </DialogContent>
        </Dialog>
    )
}
