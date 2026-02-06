import { useState, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { toast } from '@/components/ui/use-toast'
import { createUnionRewardApi } from './api'
import * as XLSX from 'xlsx'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface ImportRow {
  personSerialKey: string
  rewardName: string
}

interface BulkImportRewardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  year: string
}

export default function BulkImportRewardDialog({
  open,
  onOpenChange,
  onSuccess,
  year: initialYear,
}: BulkImportRewardDialogProps) {
  const { t } = useLanguage()
  const [importData, setImportData] = useState<ImportRow[]>([])
  const [selectedYear, setSelectedYear] = useState(initialYear)

  const currentYear = new Date().getFullYear()
  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const mutation = useMutation({
    mutationFn: async () => {
      const promises = importData.map(row =>
        createUnionRewardApi({
          personSerialKey: row.personSerialKey,
          year: Number(selectedYear),
          rewardName: row.rewardName,
        })
      )
      return Promise.all(promises)
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: `${t.union.reward.messages.importSuccess} ${importData.length} ${t.union.reward.labels.records}`,
        variant: 'success',
      })
      setImportData([])
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      const message = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.reward.messages.importFailed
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

    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data, { type: 'array' })
      const worksheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(worksheet, { header: 'A' })

      const importRows: ImportRow[] = rows
        .slice(1)
        .filter((row: any) => row.D)
        .map((row: any) => ({
          personSerialKey: String(row.D).trim(),
          rewardName: String(row.G).trim(),
        }))

      setImportData(importRows)
    } catch (error) {
      toast({
        title: t.union.common.error,
        description: t.union.reward.messages.cannotReadFile,
        variant: 'destructive',
      })
    }
  }

  const handleCancel = () => {
    setImportData([])
    onOpenChange(false)
  }

  const handleSubmit = () => {
    mutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[40vw] max-h-[75vh] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined} onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
        <VisuallyHidden><DialogTitle>{t.union.reward.dialog.importTitle}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.union.reward.dialog.importTitle}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Content */}
        <div className="p-3 overflow-y-auto max-h-[60vh]">
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-xs text-gray-600 mb-1 block">
                  {t.union.reward.labels.selectYear} <span className="text-red-500">*</span>
                </label>
                <Combobox
                  options={yearOptions}
                  value={selectedYear}
                  onValueChange={setSelectedYear}
                  placeholder={t.union.reward.labels.selectYear}
                  compact
                  width="w-full"
                  inDialog
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.union.reward.labels.selectExcelFile} <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
              />
            </div>

            {importData.length > 0 && (
              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase border-b border-gray-200 pb-1">
                  {t.union.reward.labels.importData} ({importData.length} {t.union.reward.labels.records})
                </h3>
                <div className="space-y-1 max-h-[200px] overflow-y-auto">
                  {importData.map((row, idx) => (
                    <div key={idx} className="text-[10px] text-gray-700 py-0.5 border-b border-gray-100 last:border-0">
                      <span className="font-semibold">{t.union.reward.columns.personId}:</span> {row.personSerialKey} - <span className="font-semibold">{t.union.reward.columns.position}:</span> {row.rewardName}
                    </div>
                  ))}
                </div>
              </div>
            )}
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
            disabled={mutation.isPending || importData.length === 0}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {mutation.isPending ? t.union.common.importing : t.union.common.import}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
