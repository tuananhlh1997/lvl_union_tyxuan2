import React, { useEffect } from 'react'
import { FiX, FiSave } from 'react-icons/fi'
import type { ExcelExportOptions } from '@/shared/utils/excelExport'
import { ExcelPresets } from '@/shared/utils/excelExport'
import { useExcelConfigStore, useExcelConfigUIStore } from '@/shared/utils/excelConfigStore'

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

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
        onClick={onChange}
        className={`w-8 h-4 rounded-full transition-colors ${checked ? 'bg-blue-500' : 'bg-gray-300'}`}
    >
        <div className={`w-3.5 h-3.5 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
    </button>
)

export const ExcelConfigPanel = () => {
    const { config, setConfig } = useExcelConfigStore()
    const { isOpen, setIsOpen } = useExcelConfigUIStore()

    const [headerColor, setHeaderColor] = React.useState(colorPresets[0])
    const [useAlternateRows, setUseAlternateRows] = React.useState(true)
    const [dateFormat, setDateFormat] = React.useState('dd/mm/yyyy')
    const [freezeHeader, setFreezeHeader] = React.useState(true)
    const [autoFitColumns, setAutoFitColumns] = React.useState(false)
    const [headerFontBold, setHeaderFontBold] = React.useState(true)
    const [useBorders, setUseBorders] = React.useState(true)

    useEffect(() => {
        if (isOpen && config) {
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
        setIsOpen(false)
    }

    const handlePreset = (preset: keyof typeof ExcelPresets) => {
        setConfig(ExcelPresets[preset])
        setIsOpen(false)
    }

    return (
        <>
            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="fixed top-1/2 -translate-y-1/2 right-0 z-50">
                        <div className="bg-white rounded-l-xl shadow-2xl w-80 overflow-hidden border border-gray-200">
                            {/* Header */}
                            <div className="flex items-center justify-between px-3 py-2 border-b bg-gradient-to-r from-blue-500 to-blue-600">
                                <span className="text-white text-xs font-semibold">⚙️ Cấu hình Excel</span>
                                <button onClick={() => setIsOpen(false)} className="text-white hover:bg-blue-700 p-1 rounded">
                                    <FiX size={16} />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-3 space-y-2.5 max-h-[50vh] overflow-y-auto text-[11px]">
                                {/* Presets */}
                                <div className="flex gap-1 flex-wrap">
                                    <button onClick={() => handlePreset('blueTheme')} className="px-2 py-0.5 bg-blue-500 text-white rounded text-[10px]">Xanh</button>
                                    <button onClick={() => handlePreset('greenTheme')} className="px-2 py-0.5 bg-emerald-500 text-white rounded text-[10px]">Lá</button>
                                    <button onClick={() => handlePreset('redTheme')} className="px-2 py-0.5 bg-red-500 text-white rounded text-[10px]">Đỏ</button>
                                    <button onClick={() => handlePreset('minimal')} className="px-2 py-0.5 bg-gray-400 text-white rounded text-[10px]">Tối giản</button>
                                </div>

                                <hr className="border-gray-100" />

                                {/* Date Format */}
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Ngày tháng</span>
                                    <select
                                        value={dateFormat}
                                        onChange={e => setDateFormat(e.target.value)}
                                        className="px-1.5 py-0.5 border border-gray-200 rounded text-[10px]"
                                    >
                                        {dateFormats.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                                    </select>
                                </div>

                                {/* Header Color */}
                                <div>
                                    <span className="text-gray-600 mb-1 block">Màu Header</span>
                                    <div className="flex gap-1">
                                        {colorPresets.map(c => (
                                            <button
                                                key={c.value}
                                                onClick={() => setHeaderColor(c)}
                                                className={`w-5 h-5 rounded transition-all ${headerColor.value === c.value ? 'ring-2 ring-offset-1 ring-blue-500 scale-110' : ''}`}
                                                style={{ backgroundColor: `#${c.value.slice(2)}` }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Toggles */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Header đậm</span>
                                        <Toggle checked={headerFontBold} onChange={() => setHeaderFontBold(!headerFontBold)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Hàng xen kẽ</span>
                                        <Toggle checked={useAlternateRows} onChange={() => setUseAlternateRows(!useAlternateRows)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Đóng băng tiêu đề</span>
                                        <Toggle checked={freezeHeader} onChange={() => setFreezeHeader(!freezeHeader)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Viền bảng</span>
                                        <Toggle checked={useBorders} onChange={() => setUseBorders(!useBorders)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Auto fit cột</span>
                                        <Toggle checked={autoFitColumns} onChange={() => setAutoFitColumns(!autoFitColumns)} />
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex justify-end px-3 py-2 border-t bg-gray-50">
                                <button
                                    onClick={handleSave}
                                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] text-white bg-blue-500 rounded hover:bg-blue-600"
                                >
                                    <FiSave size={10} /> Lưu
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    )
}

export default ExcelConfigPanel
