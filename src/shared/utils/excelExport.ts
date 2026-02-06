import { Workbook } from 'exceljs'
import type { Style, Fill, Border, Font, Alignment, Borders } from 'exceljs'

// ============== TYPES ==============

export interface ExcelHeaderStyle {
  font?: Partial<Font>
  fill?: Partial<Fill>
  alignment?: Partial<Alignment>
  border?: Partial<Borders>
  height?: number
}

export interface ExcelCellStyle {
  font?: Partial<Font>
  alignment?: Partial<Alignment>
  border?: Partial<Borders>
}

export interface ExcelColumnConfig {
  field?: string
  headerName?: string
  headerNameSecondary?: string
  width?: number
  // Custom value formatter for this column
  valueFormatter?: (value: any, rowData: any) => any
  // Custom cell style for this column
  cellStyle?: Partial<Style>
}

export interface ExcelExportOptions {
  // Sheet name
  sheetName?: string

  // Header styling
  headerStyle?: ExcelHeaderStyle

  // Cell styling
  cellStyle?: ExcelCellStyle

  // Alternate row color (striped rows)
  alternateRowColor?: string

  // Date format (default: 'dd/mm/yyyy')
  dateFormat?: string

  // Fields that should be treated as dates
  dateFields?: string[]

  // Fields that should show checkmark for truthy values
  checkmarkFields?: string[]

  // Freeze header row
  freezeHeader?: boolean

  // Freeze columns (number of columns to freeze from left)
  freezeColumns?: number

  // Empty value placeholder
  emptyValue?: string

  // Auto-fit column width based on content
  autoFitColumns?: boolean

  // Min/Max column width when using autoFit
  minColumnWidth?: number
  maxColumnWidth?: number

  // Use borders in table
  useBorders?: boolean
}

// ============== DEFAULT OPTIONS ==============

const defaultHeaderStyle: ExcelHeaderStyle = {
  font: { bold: true, size: 11, color: { argb: 'FF333333' } },
  fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } },
  alignment: { vertical: 'middle', horizontal: 'center', wrapText: true },
  border: {
    top: { style: 'thin', color: { argb: 'FFB0B0B0' } },
    left: { style: 'thin', color: { argb: 'FFB0B0B0' } },
    bottom: { style: 'thin', color: { argb: 'FFB0B0B0' } },
    right: { style: 'thin', color: { argb: 'FFB0B0B0' } }
  },
  height: 30
}

const defaultCellStyle: ExcelCellStyle = {
  alignment: { vertical: 'middle', wrapText: false },
  border: {
    top: { style: 'thin', color: { argb: 'FFD0D0D0' } },
    left: { style: 'thin', color: { argb: 'FFD0D0D0' } },
    bottom: { style: 'thin', color: { argb: 'FFD0D0D0' } },
    right: { style: 'thin', color: { argb: 'FFD0D0D0' } }
  }
}

const defaultOptions: ExcelExportOptions = {
  sheetName: 'Sheet1',
  headerStyle: defaultHeaderStyle,
  cellStyle: defaultCellStyle,
  dateFormat: 'dd/mm/yyyy',
  dateFields: [],
  checkmarkFields: [],
  freezeHeader: true,
  freezeColumns: 0,
  emptyValue: '-',
  autoFitColumns: false,
  minColumnWidth: 10,
  maxColumnWidth: 50,
  useBorders: true
}

// ============== HELPER FUNCTIONS ==============

const isDateField = (field: string, dateFields: string[]): boolean => {
  // Check explicit date fields
  if (dateFields.includes(field)) return true

  // Check common date field patterns
  const datePatterns = ['date', 'Date', 'Day', 'birthday', 'ngayVaoDoan', 'ngayThoiViec', 'ngayVaoDang', 'ngay', 'Ngay']
  return datePatterns.some(pattern => field.includes(pattern))
}

const formatDateValue = (value: any, format: string): string => {
  if (!value) return ''

  const date = new Date(value)
  if (isNaN(date.getTime())) return String(value)

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  // Support common formats
  switch (format) {
    case 'dd/mm/yyyy':
      return `${day}/${month}/${year}`
    case 'mm/dd/yyyy':
      return `${month}/${day}/${year}`
    case 'yyyy-mm-dd':
      return `${year}-${month}-${day}`
    case 'dd-mm-yyyy':
      return `${day}-${month}-${year}`
    default:
      return `${day}/${month}/${year}`
  }
}

const calculateColumnWidth = (data: any[], field: string, headerText: string, min: number, max: number): number => {
  let maxLength = headerText.length

  data.forEach(row => {
    const value = String(row[field] || '')
    if (value.length > maxLength) {
      maxLength = value.length
    }
  })

  // Add some padding and convert to Excel width units
  const width = Math.min(Math.max(maxLength * 1.2, min), max)
  return width
}

// ============== MAIN EXPORT FUNCTION ==============

export const exportToExcel = async (
  data: any[],
  columns: ExcelColumnConfig[],
  fileName: string,
  options: ExcelExportOptions = {}
): Promise<ArrayBuffer> => {
  try {
    // Merge with default options
    const opts = { ...defaultOptions, ...options }
    const headerStyle = { ...defaultHeaderStyle, ...opts.headerStyle }
    const cellStyle = { ...defaultCellStyle, ...opts.cellStyle }

    const workbook = new Workbook()
    const worksheet = workbook.addWorksheet(opts.sheetName!)

    // ===== Build Header Row =====
    const headerRow: string[] = columns.map(col => {
      const header = col.headerName || col.field || ''
      return col.headerNameSecondary
        ? `${header}\n${col.headerNameSecondary}`
        : header
    })

    const row1 = worksheet.addRow(headerRow)
    row1.height = headerStyle.height!

    row1.eachCell((cell) => {
      if (headerStyle.font) cell.font = headerStyle.font as Font
      if (headerStyle.alignment) cell.alignment = headerStyle.alignment as Alignment
      if (headerStyle.fill) cell.fill = headerStyle.fill as Fill
      if (opts.useBorders) {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        }
      }
    })

    // ===== Build Data Rows =====
    data.forEach((item, rowIndex) => {
      const rowData: any[] = columns.map(col => {
        const field = col.field || ''
        let value = field ? item[field] : undefined

        // Use custom valueFormatter if provided
        if (col.valueFormatter) {
          return col.valueFormatter(value, item)
        }

        // Handle date fields
        if (field && isDateField(field, opts.dateFields!)) {
          return value ? formatDateValue(value, opts.dateFormat!) : opts.emptyValue
        }

        // Handle checkmark fields
        if (field && opts.checkmarkFields!.includes(field)) {
          return value ? '✓' : ''
        }

        // Handle null/undefined
        if (value === null || value === undefined) {
          return opts.emptyValue
        }

        return value
      })

      const dataRow = worksheet.addRow(rowData)

      // Apply cell styles
      dataRow.eachCell((cell, colNumber) => {
        const colConfig = columns[colNumber - 1]

        if (cellStyle.alignment) cell.alignment = cellStyle.alignment as Alignment
        if (cellStyle.font) cell.font = cellStyle.font as Font

        if (colConfig?.cellStyle) {
          Object.assign(cell, colConfig.cellStyle)
        }

        if (opts.alternateRowColor && rowIndex % 2 === 1) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: opts.alternateRowColor.replace('#', 'FF') }
          }
        }

        if (opts.useBorders) {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          }
        }
      })
    })

    // ===== Set Column Widths =====
    worksheet.columns = columns.map((col) => {
      if (opts.autoFitColumns) {
        const header = col.headerName || col.field || ''
        const headerText = col.headerNameSecondary
          ? `${header} ${col.headerNameSecondary}`
          : header
        return {
          width: calculateColumnWidth(data, col.field || '', headerText, opts.minColumnWidth!, opts.maxColumnWidth!)
        }
      }
      return { width: (col.width || 100) / 7 }
    })

    // ===== Freeze Panes =====
    if (opts.freezeHeader || opts.freezeColumns! > 0) {
      worksheet.views = [{
        state: 'frozen',
        xSplit: opts.freezeColumns || 0,
        ySplit: opts.freezeHeader ? 1 : 0
      }]
    }

    // ===== Generate Buffer =====
    const buffer = await workbook.xlsx.writeBuffer()
    return buffer as ArrayBuffer

  } catch (error: any) {
    throw new Error(`Excel export failed: ${error.message}`)
  }
}

// ============== CONVENIENCE FUNCTION: Download Excel ==============

export const downloadExcel = async (
  data: any[],
  columns: ExcelColumnConfig[],
  fileName: string,
  options: ExcelExportOptions = {}
): Promise<void> => {
  const buffer = await exportToExcel(data, columns, fileName, options)

  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// ============== DOWNLOAD WITH SAVED CONFIG ==============

/**
 * Download Excel using saved config from store + any additional overrides
 * This is the recommended function to use for consistent export styling
 */
export const downloadExcelWithSavedConfig = async (
  data: any[],
  columns: ExcelColumnConfig[],
  fileName: string,
  overrides: ExcelExportOptions = {}
): Promise<void> => {
  // Import dynamically to avoid circular dependency
  const { useExcelConfigStore } = await import('./excelConfigStore')
  const savedConfig = useExcelConfigStore.getState().config || {}
  const mergedConfig = { ...savedConfig, ...overrides }

  await downloadExcel(data, columns, fileName, mergedConfig)
}

// ============== PRESET STYLES ==============

export const ExcelPresets = {
  // Modern blue theme
  blueTheme: {
    headerStyle: {
      font: { bold: true, size: 11, color: { argb: 'FFFFFFFF' } },
      fill: { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FF3B82F6' } },
      alignment: { vertical: 'middle' as const, horizontal: 'center' as const, wrapText: true }
    },
    alternateRowColor: '#EFF6FF'
  } as ExcelExportOptions,

  // Green theme
  greenTheme: {
    headerStyle: {
      font: { bold: true, size: 11, color: { argb: 'FFFFFFFF' } },
      fill: { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FF10B981' } },
      alignment: { vertical: 'middle' as const, horizontal: 'center' as const, wrapText: true }
    },
    alternateRowColor: '#ECFDF5'
  } as ExcelExportOptions,

  // Red theme (for CD system)
  redTheme: {
    headerStyle: {
      font: { bold: true, size: 11, color: { argb: 'FFFFFFFF' } },
      fill: { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FFEF4444' } },
      alignment: { vertical: 'middle' as const, horizontal: 'center' as const, wrapText: true }
    },
    alternateRowColor: '#FEF2F2'
  } as ExcelExportOptions,

  // Minimal/Clean style
  minimal: {
    headerStyle: {
      font: { bold: true, size: 11 },
      fill: { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FFF9FAFB' } },
      border: {
        bottom: { style: 'medium' as const, color: { argb: 'FF1F2937' } }
      }
    },
    cellStyle: {
      border: {
        bottom: { style: 'thin' as const, color: { argb: 'FFE5E7EB' } }
      }
    }
  } as ExcelExportOptions
}
