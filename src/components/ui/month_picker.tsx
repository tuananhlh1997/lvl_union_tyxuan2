import * as React from "react"
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useAuthStore } from "@/modules/auth/authStore"
import { useLanguage } from "@/shared/i18n/useLanguage"

interface MonthPickerProps {
    value: string // format: YYYY-MM
    onValueChange: (value: string) => void
    placeholder?: string
    className?: string
}

export function MonthPicker({ value, onValueChange, placeholder = "mm-yyyy", className }: MonthPickerProps) {
    const systemType = useAuthStore((s) => s.systemType)
    const isCDMode = systemType === 'CD'
    const { t } = useLanguage()

    const formatDisplayMonth = (dateStr: string) => {
        if (!dateStr) return ""
        const [year, month] = dateStr.split("-")
        return `${month}-${year}`
    }

    const [open, setOpen] = React.useState(false)
    const [inputValue, setInputValue] = React.useState(value ? formatDisplayMonth(value) : "")
    const [viewYear, setViewYear] = React.useState(() => {
        if (value) {
            const [year] = value.split("-")
            return parseInt(year)
        }
        return new Date().getFullYear()
    })

    React.useEffect(() => {
        setInputValue(value ? formatDisplayMonth(value) : "")
        if (value) {
            const [year] = value.split("-")
            setViewYear(parseInt(year))
        }
    }, [value])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value
        setInputValue(newValue)

        // Validate format MM-YYYY
        const monthRegex = /^(\d{2})-(\d{4})$/
        if (monthRegex.test(newValue)) {
            const [month, year] = newValue.split("-").map(Number)
            if (month >= 1 && month <= 12) {
                const formattedMonth = `${year}-${String(month).padStart(2, '0')}`
                onValueChange(formattedMonth)
            }
        }
    }

    const handleInputBlur = () => {
        if (!inputValue) {
            onValueChange("")
        } else if (value) {
            setInputValue(formatDisplayMonth(value))
        }
    }

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation()
        onValueChange("")
        setInputValue("")
        setOpen(false)
    }

    const handleThisMonthClick = () => {
        const now = new Date()
        const formattedMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        onValueChange(formattedMonth)
        setInputValue(formatDisplayMonth(formattedMonth))
        setViewYear(now.getFullYear())
        setOpen(false)
    }

    const handleMonthClick = (month: number) => {
        const formattedMonth = `${viewYear}-${String(month).padStart(2, '0')}`
        onValueChange(formattedMonth)
        setInputValue(formatDisplayMonth(formattedMonth))
        setOpen(false)
    }

    const handlePrevYear = () => {
        setViewYear(viewYear - 1)
    }

    const handleNextYear = () => {
        setViewYear(viewYear + 1)
    }

    const selectedMonth = value ? {
        year: parseInt(value.split("-")[0]),
        month: parseInt(value.split("-")[1])
    } : null

    const isSelectedMonth = (month: number) => {
        if (!selectedMonth) return false
        return selectedMonth.month === month && selectedMonth.year === viewYear
    }

    const isCurrentMonth = (month: number) => {
        const now = new Date()
        return now.getMonth() + 1 === month && now.getFullYear() === viewYear
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <div className={cn("relative", className)}>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={handleInputChange}
                        onBlur={handleInputBlur}
                        placeholder={placeholder}
                        className={`w-full h-full px-2 pr-14 border rounded text-[11px] leading-tight focus:outline-none focus:ring-1 border-gray-300 ${isCDMode ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`}
                    />
                    {value && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="absolute right-7 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                        <Calendar className="h-3.5 w-3.5" />
                    </button>
                </div>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" side="bottom" align="start">
                <div className="p-3">
                    <div className="flex items-center justify-between mb-3">
                        <button
                            onClick={handlePrevYear}
                            className="p-1 hover:bg-gray-100 rounded"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <div className="flex gap-2 items-center">
                            <input
                                type="number"
                                value={viewYear}
                                onChange={(e) => setViewYear(parseInt(e.target.value) || viewYear)}
                                className={`w-20 px-2 py-1 border rounded text-sm text-center focus:outline-none focus:ring-1 border-gray-300 ${isCDMode ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`}
                            />
                        </div>
                        <button
                            onClick={handleNextYear}
                            className="p-1 hover:bg-gray-100 rounded"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        {t.datePicker.months.map((name, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleMonthClick(idx + 1)}
                                className={cn(
                                    "py-2 text-xs rounded transition-colors border",
                                    isSelectedMonth(idx + 1)
                                        ? isCDMode
                                            ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                                            : "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                                        : isCurrentMonth(idx + 1)
                                            ? isCDMode
                                                ? "text-red-600 font-bold border-red-300 bg-red-50"
                                                : "text-blue-600 font-bold border-blue-300 bg-blue-50"
                                            : "border-transparent hover:bg-gray-100 text-gray-700 hover:text-black"
                                )}
                            >
                                {name}
                            </button>
                        ))}
                    </div>

                    <div className="border-t border-gray-100 mt-2 pt-2">
                        <button
                            onClick={handleThisMonthClick}
                            className={`w-full py-1.5 text-xs ${isCDMode ? 'text-red-600 hover:bg-red-50' : 'text-blue-600 hover:bg-blue-50'} rounded font-medium transition-colors`}
                        >
                            Tháng hiện tại
                        </button>
                    </div>

                </div>
            </PopoverContent>
        </Popover>
    )
}
