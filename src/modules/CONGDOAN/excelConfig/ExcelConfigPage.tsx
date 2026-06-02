import React, { useState, useEffect } from 'react'
import { App, Button } from 'antd'
import { Save, RotateCcw, FileSpreadsheet } from 'lucide-react'
import dayjs from 'dayjs'
import type { ExcelExportOptions } from '@/shared/utils/excelExport'
import { ExcelPresets } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

const colorPresets = [
  { name: 'blue', value: 'FF3B82F6', altRow: '#EFF6FF', bg: '#3B82F6' },
  { name: 'green', value: 'FF10B981', altRow: '#ECFDF5', bg: '#10B981' },
  { name: 'red', value: 'FFEF4444', altRow: '#FEF2F2', bg: '#EF4444' },
  { name: 'purple', value: 'FF8B5CF6', altRow: '#F5F3FF', bg: '#8B5CF6' },
  { name: 'orange', value: 'FFF97316', altRow: '#FFF7ED', bg: '#F97316' },
  { name: 'gray', value: 'FF6B7280', altRow: '#F9FAFB', bg: '#6B7280' },
]

const dateFormats = [
  { label: 'DD/MM/YYYY', value: 'dd/mm/yyyy' },
  { label: 'YYYY-MM-DD', value: 'yyyy-mm-dd' },
  { label: 'MM/DD/YYYY', value: 'mm/dd/yyyy' },
  { label: 'DD-MM-YYYY', value: 'dd-mm-yyyy' },
]

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button
    onClick={onChange}
    className={`relative w-10 h-5 rounded-full transition-colors ${checked ? 'bg-blue-500' : 'bg-gray-300'}`}
  >
    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
  </button>
)

export default function ExcelConfigPage() {
  const { config, setConfig, resetConfig } = useExcelConfigStore()
  const { message } = App.useApp()
  const { t } = useLanguage()
  const ec = t.excelConfig

  const [headerColor, setHeaderColor] = useState(colorPresets[0])
  const [useAlternateRows, setUseAlternateRows] = useState(true)
  const [dateFormat, setDateFormat] = useState('dd/mm/yyyy')
  const [freezeHeader, setFreezeHeader] = useState(true)
  const [autoFitColumns, setAutoFitColumns] = useState(false)
  const [headerFontBold, setHeaderFontBold] = useState(true)
  const [useBorders, setUseBorders] = useState(true)

  useEffect(() => {
    if (config) {
      setDateFormat(config.dateFormat || 'dd/mm/yyyy')
      setFreezeHeader(config.freezeHeader ?? true)
      setAutoFitColumns(config.autoFitColumns ?? false)
      setUseAlternateRows(!!config.alternateRowColor)
      setUseBorders(config.useBorders ?? true)
      setHeaderFontBold((config.headerStyle?.font as any)?.bold ?? true)
      const headerFillColor = (config.headerStyle?.fill as any)?.fgColor?.argb
      if (headerFillColor) {
        const matched = colorPresets.find(c => c.value === headerFillColor)
        if (matched) setHeaderColor(matched)
      }
    }
  }, [config])

  const handleSave = () => {
    const options: ExcelExportOptions = {
      sheetName: 'Sheet1', dateFormat, freezeHeader, freezeColumns: 0, autoFitColumns, useBorders,
      alternateRowColor: useAlternateRows ? headerColor.altRow : undefined,
      headerStyle: {
        font: { bold: headerFontBold, size: 11, color: { argb: 'FFFFFFFF' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: headerColor.value } },
        alignment: { vertical: 'middle', horizontal: 'center', wrapText: true }
      }
    }
    setConfig(options)
    message.success(ec.saved)
  }

  const handleReset = () => {
    resetConfig()
    setHeaderColor(colorPresets[0])
    setUseAlternateRows(true)
    setDateFormat('dd/mm/yyyy')
    setFreezeHeader(true)
    setAutoFitColumns(false)
    setHeaderFontBold(true)
    setUseBorders(true)
    message.success(ec.resetDone)
  }

  const handlePreset = (preset: keyof typeof ExcelPresets) => {
    setConfig(ExcelPresets[preset])
    message.success(ec.saved)
  }

  // Preview data
  const previewHeaders = ['STT', 'Mã NV', 'Họ Tên', 'Phòng Ban', 'Ngày Sinh']
  const previewData = [
    ['1', 'B114866', 'Nguyễn Văn A', 'BSQ', '24/03/2000'],
    ['2', 'B125980', 'Lê Thị B', 'BTDT', '10/05/2001'],
    ['3', 'B126118', 'Trần Văn C', 'B.VPCD', '22/07/1994'],
  ]

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] relative overflow-hidden font-sans text-gray-900">
      {/* Toolbar - Standard height and styling */}
      <div className="shrink-0 px-4 py-1.5 flex items-center justify-end border-b border-gray-200 bg-white z-10">
        <div className="flex items-center gap-2">
          <Button
            type="default"
            size="small"
            icon={<RotateCcw size={14} />}
            onClick={handleReset}
            className="h-[30px] px-3 text-[12px] font-medium rounded-md border-gray-200 text-gray-600 hover:text-gray-800"
          >
            {ec.reset}
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<Save size={14} />}
            onClick={handleSave}
            className="h-[30px] px-4 text-[12px] font-bold shadow-sm rounded-md"
            style={{ background: '#1677ff', borderColor: '#1677ff' }}
          >
            {ec.save}
          </Button>
        </div>
      </div>

      {/* Content - Left aligned area */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Settings */}
          <div className="lg:col-span-6 space-y-4">
            {/* Quick Presets */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-3">{ec.presets}</h3>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => handlePreset('blueTheme')} className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-[12px] font-medium hover:bg-blue-600 transition-colors">{ec.blue}</button>
                <button onClick={() => handlePreset('greenTheme')} className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-[12px] font-medium hover:bg-emerald-600 transition-colors">{ec.green}</button>
                <button onClick={() => handlePreset('redTheme')} className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-[12px] font-medium hover:bg-red-600 transition-colors">{ec.red}</button>
                <button onClick={() => handlePreset('minimal')} className="px-3 py-1.5 bg-gray-400 text-white rounded-lg text-[12px] font-medium hover:bg-gray-500 transition-colors">{ec.minimal}</button>
              </div>
            </div>

            {/* Date Format */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-3">{ec.dateFormat}</h3>
              <div className="flex gap-2 flex-wrap">
                {dateFormats.map(f => (
                  <button
                    key={f.value}
                    onClick={() => setDateFormat(f.value)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors ${dateFormat === f.value
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Header Color */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-3">{ec.headerColor}</h3>
              <div className="flex gap-2">
                {colorPresets.map(c => (
                  <button
                    key={c.value}
                    onClick={() => setHeaderColor(c)}
                    className={`w-8 h-8 rounded-lg transition-all ${headerColor.value === c.value ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : 'hover:scale-105'}`}
                    style={{ backgroundColor: c.bg }}
                  />
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
              <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1">Options</h3>
              {[
                { label: ec.headerBold, checked: headerFontBold, onChange: () => setHeaderFontBold(!headerFontBold) },
                { label: ec.alternateRows, checked: useAlternateRows, onChange: () => setUseAlternateRows(!useAlternateRows) },
                { label: ec.freezeHeader, checked: freezeHeader, onChange: () => setFreezeHeader(!freezeHeader) },
                { label: ec.borders, checked: useBorders, onChange: () => setUseBorders(!useBorders) },
                { label: ec.autoFit, checked: autoFitColumns, onChange: () => setAutoFitColumns(!autoFitColumns) },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-1">
                  <span className="text-[13px] text-gray-700">{item.label}</span>
                  <Toggle checked={item.checked} onChange={item.onChange} />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Preview */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-0 shadow-sm">
              <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Preview
              </h3>
              <div className="border border-gray-100 rounded-lg overflow-hidden shadow-inner bg-gray-50/50">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr>
                      {previewHeaders.map((h, i) => (
                        <th
                          key={i}
                          className="px-2 py-2.5 text-white text-center transition-colors"
                          style={{
                            backgroundColor: `#${headerColor.value.slice(2)}`,
                            fontWeight: headerFontBold ? 'bold' : 'normal',
                            borderRight: useBorders && i < previewHeaders.length - 1 ? '1px solid rgba(255,255,255,0.15)' : undefined,
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, rowIdx) => (
                      <tr key={rowIdx}>
                        {row.map((cell, colIdx) => (
                          <td
                            key={colIdx}
                            className="px-2 py-2 text-gray-600 text-center"
                            style={{
                              backgroundColor: useAlternateRows && rowIdx % 2 === 1 ? headerColor.altRow : 'white',
                              borderBottom: useBorders ? '1px solid #f1f5f9' : undefined,
                              borderRight: useBorders && colIdx < row.length - 1 ? '1px solid #f1f5f9' : undefined,
                            }}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-gray-400 italic">
                <span>Date Sample:</span>
                <span className="font-mono text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">
                  {dayjs().format(dateFormat.toUpperCase())}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
