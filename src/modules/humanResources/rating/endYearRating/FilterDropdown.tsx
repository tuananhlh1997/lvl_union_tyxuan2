import React, { useState, useRef, useEffect } from 'react'

interface FilterDropdownProps {
  options: { value: string; label: string }[]
  value: string
  onValueChange: (value: string) => void
  title: string
}

export function FilterDropdown({ options, value, onValueChange, title }: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <div className="flex items-center gap-1">
        <span className="text-xs">{title}</span>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`p-0.5 hover:bg-gray-100 rounded ${value ? 'text-blue-600' : 'text-gray-400'}`}
          title={title}
        >
          <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
            <path d="M0 0h12v2H0zM3 5h6v2H3zM5 10h2v2H5z" />
          </svg>
        </button>
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 min-w-[140px] max-h-[250px] overflow-auto">
          <div
            className="px-2 py-1 hover:bg-gray-100 cursor-pointer text-xs border-b text-gray-500"
            onClick={() => {
              onValueChange('')
              setIsOpen(false)
            }}
          >
            (Tất cả)
          </div>
          {options.map((option) => (
            <div
              key={option.value}
              className={`px-2 py-1 hover:bg-gray-100 cursor-pointer text-xs flex items-center gap-1.5 ${
                value === option.value ? 'bg-blue-50' : ''
              }`}
              onClick={() => {
                onValueChange(option.value)
                setIsOpen(false)
              }}
            >
              <input
                type="checkbox"
                checked={value === option.value}
                readOnly
                className="w-3 h-3"
              />
              <span>{option.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
