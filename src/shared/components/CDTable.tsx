import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react'
import { Table, Input, Button, Space, Tooltip, Empty } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import type { ColumnsType, TableProps } from 'antd/es/table'
import type { FilterDropdownProps } from 'antd/es/table/interface'

// ============================================================
// CDTable - Custom reusable table for Công Đoàn modules
// Pattern: aligned with D:\hr_source\hrm BaseCategoryPage
// ============================================================

export interface CDTableColumn<T = any> {
  title: string
  dataIndex?: string
  key?: string
  width?: number
  fixed?: 'left' | 'right'
  align?: 'left' | 'center' | 'right'
  sorter?: boolean | ((a: T, b: T) => number)
  render?: (value: any, record: T, index: number) => React.ReactNode
  /** Enable text search filter */
  searchable?: boolean
  /** Alias for searchable */
  search?: boolean
  /** Enable set filter (unique values dropdown) */
  filterable?: boolean
  /** Custom filters array */
  filters?: { text: string; value: string }[]
  ellipsis?: boolean
  hidden?: boolean
  className?: string
}

export interface CDTableProps<T = any> {
  /** Column definitions */
  columns: CDTableColumn<T>[]
  /** Data source array */
  dataSource: T[]
  /** Loading state */
  loading?: boolean
  /** Unique key field for each row */
  rowKey?: string | ((record: T) => string)
  /** Page size, default 50 */
  pageSize?: number
  /** Show pagination, default true */
  pagination?: boolean
  /** Toolbar left side (year selector, search button, etc.) */
  toolbarLeft?: React.ReactNode
  /** Toolbar right side (export button, add button, etc.) */
  toolbarRight?: React.ReactNode
  /** Footer content (stats bar) */
  footer?: React.ReactNode
  /** Empty message */
  emptyText?: string
  /** Row selection config */
  rowSelection?: TableProps<T>['rowSelection']
  /** Scroll x override - y is auto-calculated by ResizeObserver */
  scroll?: { x?: number | string }
  /** Row click handler */
  onRow?: (record: T, index?: number) => React.HTMLAttributes<HTMLElement>
  /** Filter change callback - returns filtered data */
  onFilterChange?: (filteredData: T[]) => void
  /** Table size */
  size?: 'small' | 'middle' | 'large'
  /** Show STT column */
  showSTT?: boolean
  /** Bordered */
  bordered?: boolean
  /** Virtual scroll for large datasets (>500 rows) */
  virtual?: boolean
  /** Extra CSS class */
  className?: string
  /** Sticky header */
  sticky?: boolean | TableProps<T>['sticky']
  /** Row class name */
  rowClassName?: (record: T, index: number) => string
}

/**
 * CDTable - Reusable Ant Design table component for the Công Đoàn system.
 * Pattern: Matches D:\hr_source\hrm\BaseCategoryPage.tsx
 * - Uses ResizeObserver to measure container and auto-calculate scroll.y
 * - Renders <Empty> instead of <Table> when dataSource is empty (no header/scrollbar shown)
 */
export function CDTable<T extends Record<string, any> = any>({
  columns,
  dataSource,
  loading = false,
  rowKey = 'personId',
  pageSize = 50,
  pagination = true,
  toolbarLeft,
  toolbarRight,
  footer,
  emptyText = 'Không có dữ liệu',
  rowSelection,
  scroll,
  onRow,
  onFilterChange,
  size = 'small',
  showSTT = true,
  bordered = true,
  virtual = false,
  className,
  sticky = true,
  rowClassName,
}: CDTableProps<T>) {

  // ── ResizeObserver (HRM pattern) ──────────────────────────────────────────
  const tableWrapperRef = useRef<HTMLDivElement>(null)
  const [tableBodyHeight, setTableBodyHeight] = useState(400)

  useEffect(() => {
    const el = tableWrapperRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      setTableBodyHeight(el.clientHeight)
    })
    ro.observe(el)
    setTableBodyHeight(el.clientHeight)
    return () => ro.disconnect()
  }, [])

  // Build search filter dropdown
  const getColumnSearchProps = useCallback((dataIndex: string): Record<string, any> => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: FilterDropdownProps) => (
      <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
        <Input
          placeholder={`Tìm kiếm...`}
          value={selectedKeys[0]}
          onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => confirm()}
          style={{ marginBottom: 8, display: 'block' }}
          size="small"
        />
        <Space>
          <Button
            type="primary"
            onClick={() => confirm()}
            icon={<SearchOutlined />}
            size="small"
            style={{ width: 70 }}
          >
            Tìm
          </Button>
          <Button
            onClick={() => { clearFilters?.(); confirm(); }}
            size="small"
            style={{ width: 70 }}
          >
            Xóa
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered: boolean) => (
      <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />
    ),
    onFilter: (value: any, record: any) => {
      const cellValue = record[dataIndex]
      if (cellValue == null) return false
      return String(cellValue).toLowerCase().includes(String(value).toLowerCase())
    },
  }), [])

  // Build set filter (unique values)
  const getSetFilterProps = useCallback((dataIndex: string, data: T[]) => {
    const uniqueValues = [...new Set(data.map(item => item[dataIndex]).filter(Boolean))]
    return {
      filters: uniqueValues.map(v => ({ text: String(v), value: String(v) })),
      onFilter: (value: any, record: any) => String(record[dataIndex]) === String(value),
      filterSearch: true,
    }
  }, [])

  // Convert CDTableColumn to Ant Design ColumnsType
  const antColumns: ColumnsType<T> = useMemo(() => {
    const cols: ColumnsType<T> = []

    // STT column
    if (showSTT) {
      cols.push({
        title: 'STT',
        key: '__stt',
        width: 55,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (_: any, __: any, index: number) => index + 1,
      })
    }

    // User-defined columns
    for (const col of columns) {
      if (col.hidden) continue

      const antCol: any = {
        title: col.title,
        dataIndex: col.dataIndex,
        key: col.key || col.dataIndex,
        width: col.width,
        fixed: col.fixed,
        align: col.align,
        ellipsis: col.ellipsis !== false ? { showTitle: false } : false,
        render: col.render
          ? (value: any, record: T, index: number) => {
            const rendered = col.render!(value, record, index)
            if (typeof rendered === 'string' && col.ellipsis !== false) {
              return <Tooltip placement="topLeft" title={rendered}>{rendered}</Tooltip>
            }
            return rendered
          }
          : col.ellipsis !== false
            ? (text: any) => <Tooltip placement="topLeft" title={text}>{text}</Tooltip>
            : undefined,
        className: col.className,
      }

      // Sorting
      if (col.sorter === true && col.dataIndex) {
        const dataIdx = col.dataIndex
        antCol.sorter = (a: any, b: any) => {
          const aVal = a[dataIdx]
          const bVal = b[dataIdx]
          if (typeof aVal === 'number' && typeof bVal === 'number') return aVal - bVal
          return String(aVal || '').localeCompare(String(bVal || ''), 'vi')
        }
      } else if (typeof col.sorter === 'function') {
        antCol.sorter = col.sorter
      }

      // Search filter
      if ((col.searchable || col.search) && col.dataIndex) {
        Object.assign(antCol, getColumnSearchProps(col.dataIndex))
      }

      // Set filter (unique values dropdown)
      if (col.filterable && col.dataIndex) {
        Object.assign(antCol, getSetFilterProps(col.dataIndex, dataSource))
      }

      // Custom filters
      if (col.filters && col.dataIndex) {
        antCol.filters = col.filters
        antCol.onFilter = (value: any, record: any) => col.dataIndex ? String(record[col.dataIndex]) === String(value) : false
        antCol.filterSearch = true
      }

      cols.push(antCol)
    }

    return cols
  }, [columns, dataSource, showSTT, getColumnSearchProps, getSetFilterProps])

  // ── Calculate total width (HRM pattern) ───────────────────────────────────
  const tableWidth = useMemo(() => {
    return columns.reduce((sum, col) => sum + (col.width || 120), 0) + (showSTT ? 55 : 0)
  }, [columns, showSTT])

  // ── Calculate scroll.y (HRM pattern: containerHeight - headerOffset) ─────
  // Adjust offset to account for header (39px) and pagination/footer (~45px)
  const paginationHeight = pagination ? 45 : 0
  const headerOffset = 39 + paginationHeight
  const tableScrollY = Math.max(tableBodyHeight - headerOffset, 80)

  // Pagination config
  const paginationConfig = pagination ? {
    pageSize,
    showSizeChanger: true,
    pageSizeOptions: ['50', '100', '200', '500'],
    showTotal: (total: number, range: [number, number]) => (
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-6">
          {footer}
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[12px] text-gray-500 font-medium whitespace-nowrap px-4 border-r border-gray-200">
            Hiển thị <span className="text-gray-900 font-bold">{range[0]}-{range[1]}</span> trên <span className="text-gray-900 font-bold">{total.toLocaleString('vi-VN')}</span>
          </div>
        </div>
      </div>
    ),
    size: 'small' as const,
  } : false

  const hasToolbar = toolbarLeft || toolbarRight
  const isEmpty = dataSource.length === 0

  return (
    <div
      className={`cd-table-wrapper ${className || ''}`}
      style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
    >
      {/* Toolbar */}
      {hasToolbar && (
        <div className="category-page-toolbar">
          <Space size="middle" wrap>{toolbarLeft}</Space>
          <Space size="middle" wrap>{toolbarRight}</Space>
        </div>
      )}

      {/* Table area - ref for ResizeObserver */}
      <div ref={tableWrapperRef} style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {/* HRM pattern: render Empty instead of Table when no data */}
        {isEmpty && !loading ? (
          <div className="h-full w-full flex items-center justify-center">
            <Empty description={emptyText} />
          </div>
        ) : (
          <Table<T>
            columns={antColumns}
            dataSource={dataSource}
            loading={loading}
            rowKey={rowKey}
            pagination={paginationConfig}
            rowSelection={rowSelection}
            scroll={{ x: scroll?.x ?? tableWidth, y: tableScrollY }}
            onRow={onRow}
            size={size}
            bordered={bordered}
            sticky={sticky}
            virtual={virtual && dataSource.length > 500}
            locale={{ emptyText }}
            rowClassName={rowClassName}
            onChange={(pagination, filters, sorter, extra) => {
              if (onFilterChange && extra.currentDataSource) {
                onFilterChange(extra.currentDataSource)
              }
            }}
            style={{ height: '100%' }}
          />
        )}
      </div>
    </div>
  )
}

/**
 * Helper to format date strings for display.
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '-'
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

/**
 * Helper to format currency values.
 */
export function formatCurrency(value: number | null | undefined): string {
  if (value == null || value === 0) return '0'
  return value.toLocaleString('vi-VN')
}

/**
 * Stat item component for footer bars.
 */
export function StatItem({ label, value, color = 'blue' }: {
  label: string
  value: string | number
  color?: 'blue' | 'red' | 'green' | 'orange'
}) {
  const colorMap = {
    blue: '#1677ff',
    red: '#ff4d4f',
    green: '#52c41a',
    orange: '#fa8c16',
  }
  const c = colorMap[color]

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700 }}>
      <span style={{ color: c }}>(</span>
      <span style={{ color: '#555', fontStyle: 'italic' }}>{label}:</span>
      <span style={{ color: c }}>{typeof value === 'number' ? value.toLocaleString('vi-VN') : value}</span>
      <span style={{ color: c }}>)</span>
    </div>
  )
}

export default CDTable
