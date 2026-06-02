import { useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { X, Download, Loader2, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

// Configure worker - use static file from public/ for both dev and production
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

interface PDFPreviewProps {
  blob: Blob
  fileName: string
  onClose: () => void
}

export default function PDFPreview({ blob, fileName, onClose }: PDFPreviewProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState(1)
  const [scale, setScale] = useState(1.0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
    setLoading(false)
    setError('')
  }

  const onDocumentLoadError = (error: any) => {
    console.error('PDF load error:', error)
    setLoading(false)
    setError('Không thể tải file PDF.')
  }

  const handleDownload = () => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl h-[90vh] p-0 flex flex-col gap-0 border-0 shadow-xl rounded-lg overflow-hidden bg-white">
        {/* Header */}
        <div className="bg-gray-100 border-b border-gray-300 px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 overflow-hidden">
            <h3 className="text-sm font-semibold text-gray-800 truncate max-w-[300px]" title={fileName}>{fileName}</h3>
            {numPages > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-200 px-2 py-1 rounded">
                <span>Trang {pageNumber} / {numPages}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Zoom Controls */}
            <div className="hidden sm:flex items-center bg-white rounded border border-gray-300 mr-2">
              <button
                onClick={() => setScale(prev => Math.max(0.5, prev - 0.1))}
                className="p-1.5 hover:bg-gray-100 text-gray-600"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-xs font-medium border-x border-gray-300">{Math.round(scale * 100)}%</span>
              <button
                onClick={() => setScale(prev => Math.min(3.0, prev + 0.1))}
                className="p-1.5 hover:bg-gray-100 text-gray-600"
                title="Phóng to"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Page Navigation */}
            <div className="flex items-center gap-1 mr-2">
              <button
                onClick={() => setPageNumber(prev => Math.max(1, prev - 1))}
                disabled={pageNumber <= 1}
                className="p-1.5 rounded hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                title="Trang trước"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPageNumber(prev => Math.min(numPages, prev + 1))}
                disabled={pageNumber >= numPages}
                className="p-1.5 rounded hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                title="Trang sau"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="h-6 w-px bg-gray-300 mx-1"></div>

            <button onClick={handleDownload} className="p-1.5 hover:bg-blue-100 rounded text-blue-600 transition-colors" title="Tải xuống">
              <Download className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-red-100 rounded text-gray-600 hover:text-red-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-gray-50 overflow-auto relative flex justify-center p-4">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-500 z-10 bg-gray-50/80">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p>Đang tải tài liệu...</p>
            </div>
          )}

          {error ? (
            <div className="flex flex-col items-center justify-center h-full text-red-500 gap-2">
              <p>{error}</p>
              <button onClick={onClose} className="text-blue-600 hover:underline text-sm">Đóng</button>
            </div>
          ) : (
            <Document
              file={blob}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={null}
              className="box-shadow-lg"
            >
              <Page
                pageNumber={pageNumber}
                scale={scale}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                className="shadow-md"
              />
            </Document>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
