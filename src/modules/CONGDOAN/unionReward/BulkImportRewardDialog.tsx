import React, { useState, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button, Select, App, Form } from 'antd'
import { createUnionRewardApi } from './api'
import { Workbook } from 'exceljs'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'
import { Info, FileSpreadsheet } from 'lucide-react'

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
  const { message } = App.useApp()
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
      message.success(`${t.union.reward.messages.importSuccess} ${importData.length} ${t.union.reward.labels.records}`)
      handleCancel()
      onSuccess()
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.reward.messages.importFailed
      message.error(msg)
    },
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const data = await file.arrayBuffer()
      const workbook = new Workbook()
      await workbook.xlsx.load(data)
      const worksheet = workbook.worksheets[0]
      if (!worksheet) throw new Error('No worksheet found')

      const getCellValue = (val: any): string => {
        if (val === null || val === undefined) return ''
        if (typeof val === 'object') {
          if ('result' in val) return String(val.result)
          if ('richText' in val && Array.isArray(val.richText)) return val.richText.map((rt: any) => rt.text).join('')
          if ('text' in val) return String(val.text)
        }
        return String(val)
      }

      let personIdCol = -1
      let rewardCol = -1
      let headerRowIndex = 1

      for (let i = 1; i <= 5; i++) {
        const row = worksheet.getRow(i)
        let foundId = false
        row.eachCell((cell, colNumber) => {
          const val = getCellValue(cell.value).toUpperCase()
          if (val.includes('MÃ THẺ') || val.includes('SỐ THẺ') || val.includes('SOTHE') || val.includes('MÃ NV') || val.includes('PERSONID') || val === 'ID') {
            personIdCol = colNumber
            foundId = true
          }
          if (val.includes('KHEN THƯỞNG') || val.includes('HÌNH THỨC') || val.includes('REWARD') || val.includes('LÝ DO')) {
            rewardCol = colNumber
          }
        })
        if (foundId) {
          headerRowIndex = i
          break
        }
      }

      if (personIdCol === -1) {
        personIdCol = 4 // Fallback
        if (rewardCol === -1) rewardCol = 7
      } else if (rewardCol === -1) {
        rewardCol = 7 // Default if ID found but reward column not found
      }

      const importRows: ImportRow[] = []
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber <= headerRowIndex) return // skip header

        const personIdVal = getCellValue(row.getCell(personIdCol).value).trim()
        if (!personIdVal) return

        const rewardVal = getCellValue(row.getCell(rewardCol).value).trim()

        importRows.push({
          personSerialKey: personIdVal,
          rewardName: rewardVal || 'Khen thưởng', // Default if empty
        })
      })

      setImportData(importRows)
    } catch (error) {
      message.error(t.union.reward.messages.cannotReadFile)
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
    <CDDrawer
      open={open}
      onClose={handleCancel}
      title={t.union.reward.dialog.importTitle}
      cancelText={t.union.common.cancel}
      submitText={t.union.common.import}
      loading={mutation.isPending}
      submitDisabled={importData.length === 0}
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-5">
        <div className="space-y-4">
          <Form.Item label={t.union.reward.labels.selectYear} required>
            <Select
              options={yearOptions}
              value={selectedYear}
              onChange={setSelectedYear}
              placeholder={t.union.reward.labels.selectYear}
            />
          </Form.Item>

          <Form.Item label={t.union.reward.labels.selectExcelFile} required>
            <div className="relative">
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="flex items-center gap-3 px-3 py-2 border border-gray-200 rounded-md bg-gray-50 hover:bg-gray-100 transition-colors">
                <FileSpreadsheet size={16} className="text-gray-400" />
                <span className="text-[13px] text-gray-600 truncate">
                  {importData.length > 0 ? `${t.union.common.confirm} ${importData.length} ${t.union.reward.labels.records}` : t.union.reward.labels.selectExcelFile}
                </span>
              </div>
            </div>
          </Form.Item>
        </div>

        {importData.length > 0 && (
          <div className="border border-gray-200 rounded-md overflow-hidden">
            <div className="px-3 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                {t.union.reward.labels.importData}
              </span>
              <span className="text-[11px] font-bold text-blue-600">
                {importData.length} {t.union.reward.labels.records}
              </span>
            </div>
            <div className="max-h-[250px] overflow-y-auto divide-y divide-gray-100">
              {importData.map((row, idx) => (
                <div key={idx} className="px-3 py-2 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-gray-300 w-4">{(idx + 1).toString().padStart(2, '0')}</span>
                    <span className="text-[13px] font-medium text-gray-700">{row.personSerialKey}</span>
                    <span className="text-[12px] text-gray-400 truncate">— {row.rewardName}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-3 bg-blue-50/50 rounded-md border border-blue-100 flex gap-3">
          <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />
          <div className="text-[12px] text-blue-800 leading-relaxed">
            <p className="font-semibold mb-1">{t.union.common.message}:</p>
            <ul className="list-disc pl-4 space-y-0.5 opacity-80">
              <li>{t.union.reward.buttons.downloadTemplate}</li>
              <li>{t.enrollment.bulk.inputCardLabel}</li>
              <li>Năm import: {selectedYear}</li>
            </ul>
          </div>
        </div>
      </div>
    </CDDrawer>
  )
}
