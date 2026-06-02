import React, { useEffect } from 'react'
import { X, Save, RotateCcw } from 'lucide-react'
import type { ExcelExportOptions } from '@/shared/utils/excelExport'
import { ExcelPresets } from '@/shared/utils/excelExport'
import { useExcelConfigStore, useExcelConfigUIStore } from '@/shared/utils/excelConfigStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

const colorPresets = [
    { name: 'blue', value: 'FF3B82F6', altRow: '#EFF6FF' },
    { name: 'green', value: 'FF10B981', altRow: '#ECFDF5' },
    { name: 'red', value: 'FFEF4444', altRow: '#FEF2F2' },
    { name: 'purple', value: 'FF8B5CF6', altRow: '#F5F3FF' },
    { name: 'orange', value: 'FFF97316', altRow: '#FFF7ED' },
    { name: 'gray', value: 'FF6B7280', altRow: '#F9FAFB' },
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
    const { config, setConfig, resetConfig } = useExcelConfigStore()
    const { isOpen, setIsOpen } = useExcelConfigUIStore()
    const { t } = useLanguage()

    const [headerColor, setHeaderColor] = React.useState(colorPresets[0])
    const [useAlternateRows, setUseAlternateRows] = React.useState(true)
    const [dateFormat, setDateFormat] = React.useState('dd/mm/yyyy')
    const [freezeHeader, setFreezeHeader] = React.useState(true)
    const [autoFitColumns, setAutoFitColumns] = React.useState(false)
    const [headerFontBold, setHeaderFontBold] = React.useState(true)
    const [useBorders, setUseBorders] = React.useState(true)

    const ec = t.excelConfig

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

    const handleReset = () => {
        resetConfig()
        setHeaderColor(colorPresets[0])
        setUseAlternateRows(true)
        setDateFormat('dd/mm/yyyy')
        setFreezeHeader(true)
        setAutoFitColumns(false)
        setHeaderFontBold(true)
        setUseBorders(true)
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
                                <span className="text-white text-xs font-semibold">⚙️ {ec.title}</span>
                                <button onClick={() => setIsOpen(false)} className="text-white hover:bg-blue-700 p-1 rounded">
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-3 space-y-2.5 max-h-[50vh] overflow-y-auto text-[11px]">
                                {/* Presets */}
                                <div>
                                    <span className="text-gray-500 text-[10px] font-medium block mb-1">{ec.presets}</span>
                                    <div className="flex gap-1 flex-wrap">
                                        <button onClick={() => handlePreset('blueTheme')} className="px-2 py-0.5 bg-blue-500 text-white rounded text-[10px]">{ec.blue}</button>
                                        <button onClick={() => handlePreset('greenTheme')} className="px-2 py-0.5 bg-emerald-500 text-white rounded text-[10px]">{ec.green}</button>
                                        <button onClick={() => handlePreset('redTheme')} className="px-2 py-0.5 bg-red-500 text-white rounded text-[10px]">{ec.red}</button>
                                        <button onClick={() => handlePreset('minimal')} className="px-2 py-0.5 bg-gray-400 text-white rounded text-[10px]">{ec.minimal}</button>
                                    </div>
                                </div>

                                <hr className="border-gray-100" />

                                {/* Date Format */}
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">{ec.dateFormat}</span>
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
                                    <span className="text-gray-600 mb-1 block">{ec.headerColor}</span>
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
                                        <span className="text-gray-600">{ec.headerBold}</span>
                                        <Toggle checked={headerFontBold} onChange={() => setHeaderFontBold(!headerFontBold)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">{ec.alternateRows}</span>
                                        <Toggle checked={useAlternateRows} onChange={() => setUseAlternateRows(!useAlternateRows)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">{ec.freezeHeader}</span>
                                        <Toggle checked={freezeHeader} onChange={() => setFreezeHeader(!freezeHeader)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">{ec.borders}</span>
                                        <Toggle checked={useBorders} onChange={() => setUseBorders(!useBorders)} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">{ec.autoFit}</span>
                                        <Toggle checked={autoFitColumns} onChange={() => setAutoFitColumns(!autoFitColumns)} />
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex justify-between px-3 py-2 border-t bg-gray-50">
                                <button
                                    onClick={handleReset}
                                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] text-gray-500 bg-white border border-gray-200 rounded hover:bg-gray-100"
                                >
                                    <RotateCcw size={10} /> {ec.reset}
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] text-white bg-blue-500 rounded hover:bg-blue-600"
                                >
                                    <Save size={10} /> {ec.save}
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
