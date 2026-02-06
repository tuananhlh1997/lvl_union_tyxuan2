import { useState, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { toast } from '@/components/ui/use-toast'
import { uploadUnionActivityApi } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface UploadActivityDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

const ALLOWED_EXTENSIONS = ['pdf']

export default function UploadActivityDialog({
  open,
  onOpenChange,
  onSuccess,
}: UploadActivityDialogProps) {
  const { t } = useLanguage()
  const [monthYear, setMonthYear] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileContent, setFileContent] = useState<string>('')
  const [remark, setRemark] = useState('')

  const currentYear = new Date().getFullYear()
  const monthOptions = useMemo(() => {
    const months = []
    for (let m = 1; m <= 12; m++) {
      const month = String(m).padStart(2, '0')
      months.push({ value: `${month}-${currentYear}`, label: `${month}/${currentYear}` })
    }
    return months
  }, [currentYear])

  const mutation = useMutation({
    mutationFn: async () => {
      if (!monthYear || !fileName || !fileContent) {
        throw new Error('Vui lòng điền đầy đủ thông tin')
      }
      return uploadUnionActivityApi({
        month_Year: monthYear,
        file_Name: fileName,
        file_Content: fileContent,
        remark: remark,
      })
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: 'Tải file thành công',
        variant: 'success',
      })
      handleCancel()
      onSuccess()
    },
    onError: (error: any) => {
      const message = error?.response?.data?.messageVi || error?.response?.data?.message || 'Tải file thất bại'
      toast({
        title: t.union.common.error,
        description: message,
        variant: 'destructive',
      })
    },
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
      toast({
        title: t.union.common.error,
        description: 'Chỉ cho phép upload file PDF',
        variant: 'destructive',
      })
      e.target.value = '' // Reset input
      return
    }

    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      setFileContent(content.split(',')[1] || content)
    }
    reader.readAsDataURL(file)
  }

  const handleCancel = () => {
    setMonthYear('')
    setFileName('')
    setFileContent('')
    setRemark('')
    onOpenChange(false)
  }

  const handleSubmit = () => {
    mutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>Tải file hoạt động công đoàn</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
          <span className="text-sm font-medium text-white">Tải file hoạt động công đoàn</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              Tháng/Năm <span className="text-red-500">*</span>
            </label>
            <Combobox
              options={monthOptions}
              value={monthYear}
              onValueChange={setMonthYear}
              placeholder="Chọn tháng/năm"
              compact
              width="w-full"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              File (PDF) <span className="text-red-500">*</span>
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
            />
            {fileName && <p className="text-[10px] text-gray-500 mt-1">Đã chọn: {fileName}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">Ghi chú</label>
            <input
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Nhập ghi chú..."
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
            />
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="h-7 px-3 text-xs"
            disabled={mutation.isPending}
          >
            {t.union.common.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={mutation.isPending || !monthYear || !fileContent}
            className="h-7 px-3 text-xs !bg-red-600 hover:!bg-red-700 !text-white"
          >
            {mutation.isPending ? 'Đang tải...' : 'Tải lên'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
