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

export interface ExcelSheetConfig {
  sheetName: string
  data: any[]
  columns: ExcelColumnConfig[]
  options?: ExcelExportOptions
}

export interface ExcelTableConfig {
  title?: string
  data: any[]
  columns: ExcelColumnConfig[]
  options?: ExcelExportOptions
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

// ============== SHEET BUILDER LOGIC ==============

/**
 * Adds a table to a worksheet at specific starting row
 * Returns the next available row index
 */
const addTableToSheet = (
  worksheet: any,
  tableConfig: ExcelTableConfig,
  globalOptions: ExcelExportOptions,
  startRow: number
): number => {
  let currentRow = startRow;
  const { title, data, columns, options: tableOptions } = tableConfig;
  const opts = { ...defaultOptions, ...globalOptions, ...tableOptions }; // Merge options
  const headerStyle = { ...defaultHeaderStyle, ...opts.headerStyle };
  const cellStyle = { ...defaultCellStyle, ...opts.cellStyle };

  // 1. Add Title Row (if present)
  if (title) {
    const titleRow = worksheet.getRow(currentRow);
    // Explicitly set value for the first cell in merge range
    titleRow.getCell(1).value = title;

    // Merge cells across all columns
    if (columns.length > 1) {
      worksheet.mergeCells(currentRow, 1, currentRow, columns.length);
    }

    // Style Title
    titleRow.getCell(1).font = { bold: true, size: 14, color: { argb: 'FF333333' } };
    titleRow.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
    titleRow.height = 30; // Custom height for title

    currentRow++;
  }

  // 2. Build Header Row
  const headerTexts: string[] = columns.map(col => {
    const header = col.headerName || col.field || '';
    return col.headerNameSecondary
      ? `${header}\n${col.headerNameSecondary}`
      : header;
  });

  const headerRow = worksheet.getRow(currentRow);
  headerRow.values = headerTexts;
  headerRow.height = headerStyle.height!;

  headerRow.eachCell({ includeEmpty: true }, (cell: any, colNumber: number) => {
    if (headerStyle.font) cell.font = headerStyle.font as Font;
    if (headerStyle.alignment) cell.alignment = headerStyle.alignment as Alignment;
    if (headerStyle.fill) cell.fill = headerStyle.fill as Fill;
    if (opts.useBorders) {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    }
  });

  currentRow++;

  // 3. Build Data Rows
  if (data && data.length > 0) {
    data.forEach((item, index) => {
      const rowData: any[] = columns.map(col => {
        const field = col.field || '';
        let value = field ? item[field] : undefined;

        if (col.valueFormatter) {
          return col.valueFormatter(value, item);
        }

        if (field && isDateField(field, opts.dateFields!)) {
          return value ? formatDateValue(value, opts.dateFormat!) : opts.emptyValue;
        }

        if (field && opts.checkmarkFields!.includes(field)) {
          return value ? '✓' : '';
        }

        if (value === null || value === undefined) {
          return opts.emptyValue;
        }

        return value;
      });

      const dataRow = worksheet.getRow(currentRow);
      dataRow.values = rowData;

      // Apply cell styles
      dataRow.eachCell({ includeEmpty: true }, (cell: any, colNumber: number) => {
        const colConfig = columns[colNumber - 1];

        if (cellStyle.alignment) cell.alignment = cellStyle.alignment as Alignment;
        if (cellStyle.font) cell.font = cellStyle.font as Font;

        if (colConfig?.cellStyle) {
          Object.assign(cell, colConfig.cellStyle);
        }

        if (opts.alternateRowColor && index % 2 === 1) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: opts.alternateRowColor.replace('#', 'FF') }
          };
        }

        if (opts.useBorders) {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };
        }
      });

      currentRow++;
    });
  } else {
    // Optional: Add "No Data" row?
  }

  return currentRow;
};

// Reused by single sheet export (backwards compat)
const buildSheet = (workbook: Workbook, sheetConfig: ExcelSheetConfig, globalOptions: ExcelExportOptions) => {
  const worksheet = workbook.addWorksheet(sheetConfig.sheetName || globalOptions.sheetName || 'Sheet1');
  addTableToSheet(worksheet, {
    data: sheetConfig.data,
    columns: sheetConfig.columns,
    options: sheetConfig.options
  }, globalOptions, 1);

  // Set Column Widths (Global for sheet) based on first table
  // This logic is simplified; for multi-table it might need improvement
  const { columns, data, options } = sheetConfig;
  const opts = { ...defaultOptions, ...globalOptions, ...options };

  worksheet.columns = columns.map((col) => {
    if (opts.autoFitColumns) {
      const header = col.headerName || col.field || '';
      return {
        width: calculateColumnWidth(data, col.field || '', header, opts.minColumnWidth!, opts.maxColumnWidth!)
      };
    }
    return { width: (col.width || 100) / 7 };
  });

  if (opts.freezeHeader) {
    worksheet.views = [{ state: 'frozen', xSplit: 0, ySplit: 1 }];
  }
}

// ============== MAIN EXPORT FUNCTION ==============

export const exportToExcel = async (
  data: any[],
  columns: ExcelColumnConfig[],
  fileName: string,
  options: ExcelExportOptions = {}
): Promise<ArrayBuffer> => {
  try {
    const workbook = new Workbook()
    buildSheet(workbook, { sheetName: options.sheetName || 'Sheet1', data, columns, options }, options)
    const buffer = await workbook.xlsx.writeBuffer()
    return buffer as ArrayBuffer
  } catch (error: any) {
    throw new Error(`Excel export failed: ${error.message}`)
  }
}

export const exportMultipleSheetsToExcel = async (
  sheets: ExcelSheetConfig[],
  fileName: string,
  globalOptions: ExcelExportOptions = {}
): Promise<ArrayBuffer> => {
  try {
    const workbook = new Workbook()
    sheets.forEach(sheetConfig => {
      buildSheet(workbook, sheetConfig, globalOptions)
    })
    const buffer = await workbook.xlsx.writeBuffer()
    return buffer as ArrayBuffer
  } catch (error: any) {
    throw new Error(`Multi-sheet Excel export failed: ${error.message}`)
  }
}

export const exportTablesToSingleSheet = async (
  tables: ExcelTableConfig[],
  fileName: string,
  globalOptions: ExcelExportOptions = {}
): Promise<ArrayBuffer> => {
  try {
    const workbook = new Workbook();
    const sheetName = globalOptions.sheetName || 'Sheet1';
    const worksheet = workbook.addWorksheet(sheetName);

    let currentRow = 1;

    // Ensure column widths are set based on the table with MOST columns or specific config?
    // Excel columns are global.
    // We will accumulate constraints or just take the union of columns if possible?
    // Limitation: If tables have different column counts, width setting is tricky.
    // We will set widths based on the LAST table (often the most detailed one) or the one with max columns.
    // For now, let's find the table with max columns.
    const maxColsTable = tables.reduce((prev, current) => (current.columns.length > prev.columns.length) ? current : prev, tables[0]);

    tables.forEach((table, index) => {
      currentRow = addTableToSheet(worksheet, table, globalOptions, currentRow);
      currentRow += 2; // Add spacing between tables
    });

    // Optimize column widths based on the 'maxColsTable' or aggregate?
    // We'll use maxColsTable for now.
    const opts = { ...defaultOptions, ...globalOptions };

    if (maxColsTable) {
      worksheet.columns = maxColsTable.columns.map(col => {
        // Width calculation logic...
        const header = col.headerName || col.field || '';
        // We should ideally check ALL tables for data width in this column index... expensive.
        // Falling back to fixed width or auto fit on max table.
        return { width: (col.width || 100) / 7 };
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer as ArrayBuffer;

  } catch (error: any) {
    throw new Error(`Multi-table export failed: ${error.message}`);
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
