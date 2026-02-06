import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface ComboboxProps {
  options: Array<{ value: string; label: string; key?: string }>
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  compact?: boolean
  allowCustom?: boolean
  width?: string
  inDialog?: boolean
  className?: string
}

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select option...",
  compact = false,
  allowCustom = false,
  width = "w-96",
  inDialog = false,
  className
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const selectedItemRef = React.useRef<HTMLButtonElement>(null)

  const filtered = options.filter((option) =>
    option.label.toLowerCase().includes(search.toLowerCase())
  )

  // Reset search khi đóng popover
  React.useEffect(() => {
    if (!open) {
      setSearch("")
    }
  }, [open])

  // Lưu value cuối cùng
  const lastValueRef = React.useRef(value)
  React.useEffect(() => {
    if (value) {
      lastValueRef.current = value
    }
  }, [value])

  // Scroll đến item đã chọn khi popover mở
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)

    if (isOpen) {
      setTimeout(() => {
        if (!scrollRef.current) return

        const targetValue = value || lastValueRef.current
        if (!targetValue) return

        try {
          const escapedValue = CSS.escape(targetValue)
          const selectedElement = scrollRef.current.querySelector(
            `[data-value="${escapedValue}"]`
          ) as HTMLElement

          if (selectedElement) {
            selectedElement.scrollIntoView({
              block: 'center',
              behavior: 'auto'
            })
          }
        } catch (error) {
          console.error('Scroll error:', error)
        }
      }, 100)
    }
  }

  if (compact) {
    return (
      <Popover open={open} onOpenChange={handleOpenChange} modal={inDialog}>
        <PopoverTrigger asChild>
          <button className={cn("w-full h-[27px] px-2 border rounded text-[11px] leading-tight font-normal focus:outline-none focus:ring-1 flex items-center justify-between bg-white border-gray-300 focus:ring-blue-400 hover:bg-gray-50", className)}>
            <span className="truncate">
              {value ? (options.find(o => o.value === value)?.label || value) : placeholder}
            </span>
            <ChevronsUpDown className="h-3 w-3 opacity-50 flex-shrink-0 ml-1" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className={cn("p-0 pointer-events-auto", width, inDialog ? "z-[9999]" : "z-[9999]")}
          side="bottom"
          align="start"
          sideOffset={2}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div className="p-1.5 border-b border-gray-200">
            <input
              placeholder="Tìm kiếm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-blue-400"
              autoFocus
            />
          </div>
          <div className="max-h-64 overflow-y-auto" ref={scrollRef}>
            {filtered.length === 0 ? (
              <div className="p-3 text-xs text-gray-500 text-center">
                {allowCustom && search ? (
                  <button
                    onClick={() => {
                      onValueChange(search)
                      setOpen(false)
                    }}
                    className="w-full px-2 py-1.5 text-xs hover:bg-gray-100 text-left transition-colors text-blue-600"
                  >
                    + Thêm mới: "{search}"
                  </button>
                ) : (
                  "Không tìm thấy kết quả"
                )}
              </div>
            ) : (
              <>
                {filtered.map((option, idx) => (
                  <button
                    key={option.key || option.value || idx}
                    ref={value === option.value ? selectedItemRef : null}
                    data-value={option.value}
                    onClick={() => {
                      if (value === option.value) {
                        onValueChange('')
                      } else {
                        onValueChange(option.value)
                      }
                      setOpen(false)
                    }}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-gray-100 text-left transition-colors",
                      value === option.value && "bg-blue-50"
                    )}
                  >
                    <Check
                      className={cn(
                        "h-3 w-3 flex-shrink-0",
                        value === option.value ? "opacity-100 text-blue-600" : "opacity-0"
                      )}
                    />
                    <span className="flex-1 text-left">{option.label}</span>
                  </button>
                ))}
                {allowCustom && search && !filtered.some(o => o.label.toLowerCase() === search.toLowerCase()) && (
                  <button
                    onClick={() => {
                      onValueChange(search)
                      setOpen(false)
                    }}
                    className="w-full px-2 py-1.5 text-xs hover:bg-gray-100 text-left transition-colors text-blue-600 border-t border-gray-200"
                  >
                    + Thêm mới: "{search}"
                  </button>
                )}
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange} modal={inDialog}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
        >
          <span className="truncate">
            {value
              ? (options.find((option) => option.value === value)?.label || value)
              : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn("p-0 pointer-events-auto", width, inDialog ? "z-[9999]" : "z-[100]")}
        side="bottom"
        align="start"
        sideOffset={4}
      >
        <div className="p-2 border-b border-gray-200">
          <input
            placeholder="Tìm kiếm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            autoFocus
          />
        </div>
        <div className="max-h-80 overflow-y-auto" ref={scrollRef}>
          {filtered.length === 0 ? (
            <div className="p-4 text-sm text-gray-500 text-center">
              {allowCustom && search ? (
                <button
                  onClick={() => {
                    onValueChange(search)
                    setOpen(false)
                  }}
                  className="w-full px-3 py-2 text-sm hover:bg-gray-100 text-left transition-colors text-blue-600"
                >
                  + Thêm mới: "{search}"
                </button>
              ) : (
                "Không tìm thấy kết quả"
              )}
            </div>
          ) : (
            <>
              {filtered.map((option) => (
                <button
                  key={option.value}
                  ref={value === option.value ? selectedItemRef : null}
                  data-value={option.value}
                  onClick={() => {
                    if (value === option.value) {
                      onValueChange('')
                    } else {
                      onValueChange(option.value)
                    }
                    setOpen(false)
                  }}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-gray-100 text-left",
                    value === option.value && "bg-blue-50"
                  )}
                >
                  <Check
                    className={cn(
                      "h-4 w-4 flex-shrink-0",
                      value === option.value ? "opacity-100 text-blue-600" : "opacity-0"
                    )}
                  />
                  <span className="flex-1 text-left">{option.label}</span>
                </button>
              ))}
              {allowCustom && search && !filtered.some(o => o.label.toLowerCase() === search.toLowerCase()) && (
                <button
                  onClick={() => {
                    onValueChange(search)
                    setOpen(false)
                  }}
                  className="w-full px-3 py-2 text-sm hover:bg-gray-100 text-left transition-colors text-blue-600 border-t border-gray-200"
                >
                  + Thêm mới: "{search}"
                </button>
              )}
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
