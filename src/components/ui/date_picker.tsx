import * as React from "react"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface DatePickerProps {
  value: string // format: YYYY-MM-DD
  onValueChange: (value: string) => void
  placeholder?: string
}

export function DatePicker({ value, onValueChange, placeholder = "Chọn ngày..." }: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState(value || "")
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
  }, [value])

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return ""
    const [year, month, day] = dateStr.split("-")
    return `${month}-${year}`
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    
    // Validate format MM-YYYY
    const dateRegex = /^(\d{2})-(\d{4})$/
    if (dateRegex.test(newValue)) {
      const [month, year] = newValue.split("-").map(Number)
      
      if (month >= 1 && month <= 12) {
        // Set to first day of the month
        const formattedDate = `${year}-${String(month).padStart(2, '0')}-01`
        onValueChange(formattedDate)
        setInputValue(`${String(month).padStart(2, '0')}-${year}`)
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

  const monthNames = [
    "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
    "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
  ]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            placeholder={placeholder}
            className="w-full px-2 py-1 pr-8 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-blue-500"
          />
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
                className="px-3 py-1 border rounded text-sm focus:outline-none focus:ring-1 border-gray-300 focus:ring-blue-500 w-28 relative z-10"
              >
                {monthNames.map((name, idx) => (
                  <option key={idx} value={idx + 1}>{name}</option>
                ))}
              </select>
              <input
                type="number"
                value={viewDate.year}
                onChange={(e) => setViewDate({ ...viewDate, year: parseInt(e.target.value) || viewDate.year })}
                className="w-20 px-2 py-1 border rounded text-sm text-center focus:outline-none focus:ring-1 border-gray-300 focus:ring-blue-500"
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
            {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map((day) => (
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
                  "h-8 text-sm rounded hover:bg-gray-100 transition-colors",
                  isSelectedDate(day) && "bg-blue-500 text-white hover:bg-blue-600"
                )}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// Demo usage
export default function DatePickerDemo() {
  const [date, setDate] = React.useState("2025-12-27")

  return (
    <div className="p-8 max-w-md">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Chọn ngày:</label>
          <DatePicker
            value={date}
            onValueChange={setDate}
            placeholder="MM-YYYY"
          />
        </div>
        <div className="text-sm text-gray-600">
          Ngày đã chọn: <span className="font-medium">{date || "Chưa chọn"}</span>
        </div>
        <div className="text-xs text-gray-500 mt-4 p-3 bg-gray-50 rounded">
          <p className="font-medium mb-1">Hướng dẫn:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Nhập trực tiếp: MM-YYYY (ví dụ: 07-2025)</li>
            <li>Click icon lịch để chọn tháng từ calendar</li>
            <li>Chọn tháng và năm từ dropdown</li>
          </ul>
        </div>
      </div>
    </div>
  )
}