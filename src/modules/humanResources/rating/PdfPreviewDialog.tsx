import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog'

interface PdfPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  pdfUrl: string | null
  isLoading: boolean
}

export const PdfPreviewDialog = ({ open, onOpenChange, pdfUrl, isLoading }: PdfPreviewDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[98vw] w-[98vw] h-[95vh] !max-h-[95vh] p-0 flex flex-col">
        <DialogHeader className="px-6 py-2 border-b flex-shrink-0 relative">
          <DialogTitle>Xem trước PDF</DialogTitle>
          <DialogClose className="absolute right-4 top-2 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-gray-950 focus:ring-offset-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </DialogClose>
        </DialogHeader>
        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
                <p className="text-lg font-semibold text-gray-800 mb-2">Đang tạo PDF...</p>
                <p className="text-sm text-gray-600 mb-1">Vui lòng chờ trong giây lát</p>
                <p className="text-xs text-gray-500">Quá trình này có thể mất vài phút với dữ liệu lớn</p>
              </div>
            </div>
          ) : pdfUrl ? (
            <iframe src={pdfUrl} className="w-full h-full border-0" title="PDF Preview" />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}