import * as React from "react"
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useAuthStore } from "@/modules/auth/authStore"
import { useLanguage } from "@/shared/i18n/useLanguage"

interface DatePickerProps {
  value: string // format: YYYY-MM-DD
  onValueChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function DatePicker({ value, onValueChange, placeholder = "dd-mm-yyyy", className }: DatePickerProps) {
  const systemType = useAuthStore((s) => s.systemType)
  const isCDMode = systemType === 'CD'
  const { t } = useLanguage()

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return ""
    const [year, month, day] = dateStr.split("-")
    return `${day}-${month}-${year}`
  }

  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState(value ? formatDisplayDate(value) : "")
  const [viewDate, setViewDate] = React.useState(() => {
    if (value) {
      const [year, month] = value.split("-")
      return { year: parseInt(year), month: parseInt(month) }
    }
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() + 1 }
  })

  React.useEffect(() => {
    setInputValue(value ? formatDisplayDate(value) : "")
    if (value) {
      const [year, month] = value.split("-")
      setViewDate({ year: parseInt(year), month: parseInt(month) })
    }
  }, [value])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)

    // Validate format DD-MM-YYYY
    const dateRegex = /^(\d{2})-(\d{2})-(\d{4})$/
    if (dateRegex.test(newValue)) {
      const [day, month, year] = newValue.split("-").map(Number)
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        const formattedDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
        onValueChange(formattedDate)
      }
    }
  }

  const handleInputBlur = () => {
    if (!inputValue) {
      onValueChange("")
    } else if (value) {
      setInputValue(formatDisplayDate(value))
    }
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onValueChange("")
    setInputValue("")
    setOpen(false)
  }

  const handleTodayClick = () => {
    const now = new Date()
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    onValueChange(formattedDate)
    setInputValue(formatDisplayDate(formattedDate))
    setViewDate({ year: now.getFullYear(), month: now.getMonth() + 1 })
    setOpen(false)
  }

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate()
  }

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month - 1, 1).getDay()
  }

  const handleDateClick = (day: number) => {
    const formattedDate = `${viewDate.year}-${String(viewDate.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    onValueChange(formattedDate)
    setInputValue(formatDisplayDate(formattedDate))
    setOpen(false)
  }

  const handlePrevMonth = () => {
    if (viewDate.month === 1) {
      setViewDate({ year: viewDate.year - 1, month: 12 })
    } else {
      setViewDate({ ...viewDate, month: viewDate.month - 1 })
    }
  }

  const handleNextMonth = () => {
    if (viewDate.month === 12) {
      setViewDate({ year: viewDate.year + 1, month: 1 })
    } else {
      setViewDate({ ...viewDate, month: viewDate.month + 1 })
    }
  }

  const daysInMonth = getDaysInMonth(viewDate.year, viewDate.month)
  const firstDay = getFirstDayOfMonth(viewDate.year, viewDate.month)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i)

  const selectedDate = value ? new Date(value) : null
  const isSelectedDate = (day: number) => {
    if (!selectedDate) return false
    return selectedDate.getDate() === day &&
      selectedDate.getMonth() + 1 === viewDate.month &&
      selectedDate.getFullYear() === viewDate.year
  }

  const isToday = (day: number) => {
    const today = new Date()
    return today.getDate() === day &&
      today.getMonth() + 1 === viewDate.month &&
      today.getFullYear() === viewDate.year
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
            className={`w-full h-full px-2 py-1 pr-14 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 ${isCDMode ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`}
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
      <PopoverContent className="w-80 p-0" side="bottom" align="start">
        <div className="p-3">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={handlePrevMonth}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2 items-center">
              <select
                value={viewDate.month}
                onChange={(e) => setViewDate({ ...viewDate, month: parseInt(e.target.value) })}
                className={`px-3 py-1 border rounded text-sm focus:outline-none focus:ring-1 border-gray-300 ${isCDMode ? 'focus:ring-red-500' : 'focus:ring-blue-500'} w-28 relative z-10`}
              >
                {t.datePicker.months.map((name, idx) => (
                  <option key={idx} value={idx + 1}>{name}</option>
                ))}
              </select>
              <input
                type="number"
                value={viewDate.year}
                onChange={(e) => setViewDate({ ...viewDate, year: parseInt(e.target.value) || viewDate.year })}
                className={`w-20 px-2 py-1 border rounded text-sm text-center focus:outline-none focus:ring-1 border-gray-300 ${isCDMode ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`}
              />
            </div>
            <button
              onClick={handleNextMonth}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {t.datePicker.days.map((day) => (
              <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
            {emptyDays.map((i) => (
              <div key={`empty-${i}`} />
            ))}
            {days.map((day) => (
              <button
                key={day}
                onClick={() => handleDateClick(day)}
                className={cn(
                  "h-8 text-sm rounded transition-colors border",
                  isSelectedDate(day)
                    ? isCDMode
                      ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                      : "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                    : isToday(day)
                      ? isCDMode
                        ? "text-red-600 font-bold border-red-300 bg-red-50 mx-auto w-full"
                        : "text-blue-600 font-bold border-blue-300 bg-blue-50 mx-auto w-full"
                      : "border-transparent hover:bg-gray-100 text-gray-700 hover:text-black"
                )}
              >
                {day}
              </button>
            ))}
          </div>

          <div className="border-t border-gray-100 mt-2 pt-2">
            <button
              onClick={handleTodayClick}
              className={`w-full py-1.5 text-xs ${isCDMode ? 'text-red-600 hover:bg-red-50' : 'text-blue-600 hover:bg-blue-50'} rounded font-medium transition-colors`}
            >
              {t.datePicker.today}
            </button>
          </div>

        </div>
      </PopoverContent>
    </Popover>
  )
}
