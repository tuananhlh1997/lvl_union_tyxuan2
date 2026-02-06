import React, { useState, useEffect } from 'react'
import { FiX, FiSave, FiSettings, FiRotateCcw } from 'react-icons/fi'
import type { ExcelExportOptions } from '@/shared/utils/excelExport'
import { ExcelPresets } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

interface ExcelExportConfigModalProps {
    isOpen: boolean
    onClose: () => void
    onSave?: (options: ExcelExportOptions) => void
}

const colorPresets = [
    { name: 'Xanh dương', value: 'FF3B82F6', altRow: '#EFF6FF' },
    { name: 'Xanh lá', value: 'FF10B981', altRow: '#ECFDF5' },
    { name: 'Đỏ', value: 'FFEF4444', altRow: '#FEF2F2' },
    { name: 'Tím', value: 'FF8B5CF6', altRow: '#F5F3FF' },
    { name: 'Cam', value: 'FFF97316', altRow: '#FFF7ED' },
    { name: 'Xám', value: 'FF6B7280', altRow: '#F9FAFB' },
]

const dateFormats = [
    { label: 'DD/MM/YYYY', value: 'dd/mm/yyyy' },
    { label: 'YYYY-MM-DD', value: 'yyyy-mm-dd' },
]

// Toggle Switch Component
const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
        onClick={onChange}
        className={`w-9 h-5 rounded-full transition-colors ${checked ? 'bg-blue-500' : 'bg-gray-300'}`}
    >
        <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
    </button>
)

export const ExcelExportConfigModal: React.FC<ExcelExportConfigModalProps> = ({ isOpen, onClose, onSave }) => {
    const { config, setConfig, resetConfig } = useExcelConfigStore()

    const [sheetName, setSheetName] = useState('Sheet1')
    const [headerColor, setHeaderColor] = useState(colorPresets[0])
    const [useAlternateRows, setUseAlternateRows] = useState(true)
    const [dateFormat, setDateFormat] = useState('dd/mm/yyyy')
    const [freezeHeader, setFreezeHeader] = useState(true)
    const [autoFitColumns, setAutoFitColumns] = useState(false)
    const [headerFontBold, setHeaderFontBold] = useState(true)
    const [useBorders, setUseBorders] = useState(true)

    useEffect(() => {
        if (isOpen && config) {
            setSheetName(config.sheetName || 'Sheet1')
            setDateFormat(config.dateFormat || 'dd/mm/yyyy')
            setFreezeHeader(config.freezeHeader ?? true)
            setAutoFitColumns(config.autoFitColumns ?? false)
            setUseAlternateRows(!!config.alternateRowColor)
            setUseBorders(config.useBorders ?? true)

            const headerFillColor = (config.headerStyle?.fill as any)?.fgColor?.argb
            if (headerFillColor) {
                const matched = colorPresets.find(c => c.value === headerFillColor)
                if (matched) setHeaderColor(matched)
            }
            setHeaderFontBold((config.headerStyle?.font as any)?.bold ?? true)
        }
    }, [isOpen, config])

    if (!isOpen) return null

    const handleSave = () => {
        const options: ExcelExportOptions = {
            sheetName, dateFormat, freezeHeader, freezeColumns: 0, autoFitColumns, useBorders,
            alternateRowColor: useAlternateRows ? headerColor.altRow : undefined,
            headerStyle: {
                font: { bold: headerFontBold, size: 11, color: { argb: 'FFFFFFFF' } },
                fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: headerColor.value } },
                alignment: { vertical: 'middle', horizontal: 'center', wrapText: true }
            }
        }
        setConfig(options)
        onSave?.(options)
        onClose()
    }

    const handlePreset = (preset: keyof typeof ExcelPresets) => {
        setConfig(ExcelPresets[preset])
        onSave?.(ExcelPresets[preset])
        onClose()
    }

    const handleReset = () => {
        resetConfig()
        setSheetName('Sheet1')
        setHeaderColor(colorPresets[0])
        setUseAlternateRows(true)
        setDateFormat('dd/mm/yyyy')
        setFreezeHeader(true)
        setAutoFitColumns(false)
        setHeaderFontBold(true)
        setUseBorders(true)
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-[380px] overflow-hidden" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-blue-500 to-blue-600">
                    <div className="flex items-center gap-2 text-white">
                        <FiSettings size={16} />
                        <h2 className="font-semibold text-sm">Cấu hình Export Excel</h2>
                    </div>
                    <button onClick={onClose} className="text-white/80 hover:text-white"><FiX size={18} /></button>
                </div>

                {/* Body */}
                <div className="p-4 space-y-3 max-h-[55vh] overflow-y-auto text-xs">
                    {/* Presets */}
                    <div className="flex gap-1.5 flex-wrap">
                        <button onClick={() => handlePreset('blueTheme')} className="px-2 py-1 bg-blue-500 text-white rounded text-[11px] hover:bg-blue-600">Xanh</button>
                        <button onClick={() => handlePreset('greenTheme')} className="px-2 py-1 bg-emerald-500 text-white rounded text-[11px] hover:bg-emerald-600">Lá</button>
                        <button onClick={() => handlePreset('redTheme')} className="px-2 py-1 bg-red-500 text-white rounded text-[11px] hover:bg-red-600">Đỏ</button>
                        <button onClick={() => handlePreset('minimal')} className="px-2 py-1 bg-gray-400 text-white rounded text-[11px] hover:bg-gray-500">Tối giản</button>
                    </div>

                    <hr className="border-gray-200" />

                    {/* Sheet Name + Date Format */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1 block">Tên Sheet</label>
                            <input
                                type="text"
                                value={sheetName}
                                onChange={e => setSheetName(e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                            />
                        </div>
                        <div>
                            <label className="text-[11px] font-medium text-gray-600 mb-1 block">Định dạng ngày</label>
                            <select
                                value={dateFormat}
                                onChange={e => setDateFormat(e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                            >
                                {dateFormats.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Header Color */}
                    <div>
                        <label className="text-[11px] font-medium text-gray-600 mb-1.5 block">Màu Header</label>
                        <div className="flex gap-1.5">
                            {colorPresets.map(c => (
                                <button
                                    key={c.value}
                                    onClick={() => setHeaderColor(c)}
                                    className={`w-6 h-6 rounded transition-all ${headerColor.value === c.value ? 'ring-2 ring-offset-1 ring-blue-500 scale-110' : 'hover:scale-105'}`}
                                    style={{ backgroundColor: `#${c.value.slice(2)}` }}
                                    title={c.name}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Toggles */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Header in đậm</span>
                            <Toggle checked={headerFontBold} onChange={() => setHeaderFontBold(!headerFontBold)} />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Hàng xen kẽ màu</span>
                            <Toggle checked={useAlternateRows} onChange={() => setUseAlternateRows(!useAlternateRows)} />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Đóng băng tiêu đề</span>
                            <Toggle checked={freezeHeader} onChange={() => setFreezeHeader(!freezeHeader)} />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Tự động fit cột</span>
                            <Toggle checked={autoFitColumns} onChange={() => setAutoFitColumns(!autoFitColumns)} />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Viền bảng</span>
                            <Toggle checked={useBorders} onChange={() => setUseBorders(!useBorders)} />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
                    <button onClick={handleReset} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                        <FiRotateCcw size={12} /> Reset
                    </button>
                    <div className="flex items-center gap-2">
                        <button onClick={onClose} className="px-3 py-1.5 text-xs text-gray-600 bg-white border border-gray-300 rounded hover:bg-gray-50">Hủy</button>
                        <button onClick={handleSave} className="flex items-center gap-1 px-3 py-1.5 text-xs text-white bg-blue-500 rounded hover:bg-blue-600">
                            <FiSave size={12} /> Lưu
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ExcelExportConfigModal
