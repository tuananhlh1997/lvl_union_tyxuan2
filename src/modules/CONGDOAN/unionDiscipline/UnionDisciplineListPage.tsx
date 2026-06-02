import React, { useState, useEffect, useRef, useMemo, memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, Input, App, Empty, Pagination, Select, Spin } from 'antd'
import { Download, Search, RefreshCw, Users, AlertTriangle } from 'lucide-react'
import { getUnionDisciplineApi, type UnionDisciplineData } from './api'
import { mapApiToUnionDiscipline } from './hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { extractApiList } from '@/shared/utils/apiMapper'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter, renderDateFilter } from '@/shared/utils/tableHelpers'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import dayjs from 'dayjs'

const THEME_COLOR = '#1677ff'
const currentYear = new Date().getFullYear()

const renderHeader = (title: string) => {
  if (!title || typeof title !== 'string') return title
  const lines = title.split('\n')
  if (lines.length <= 1) return title
  return (
    <div className="flex flex-col leading-[1.2] py-1">
      <span className="whitespace-nowrap text-[11px] font-semibold">{lines[0]}</span>
      <span className="text-[10px] font-normal text-gray-500 whitespace-nowrap">{lines[1]}</span>
    </div>
  )
}

const formatDate = (v: string | null | undefined) => {
  if (!v) return ''
  return dayjs(v).format('DD/MM/YYYY')
}

const UnionDisciplineListPage = memo(function UnionDisciplineListPage() {
  const { t } = useLanguage()
  const { message } = App.useApp()

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [year, setYear] = useSessionStorage('unionDiscipline_year', String(currentYear))
  const [activeYear, setActiveYear] = useState<string>(year)

  const [searchTrigger, setSearchTrigger] = useState(0)

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  const [isExporting, setIsExporting] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  const yearOptions = useMemo(() =>
    Array.from({ length: 5 }, (_, i) => {
      const y = currentYear - i
      return { value: String(y), label: String(y) }
    }), []
  )

  const { data: disciplineList = [] as UnionDisciplineData[], isLoading, refetch } = useQuery<UnionDisciplineData[]>({
    queryKey: ['unionDiscipline', activeYear, searchTrigger],
    queryFn: async () => {
      const response = await getUnionDisciplineApi(activeYear)
      const data = extractApiList<UnionDisciplineData>(response)
      return data.map((item, index) => mapApiToUnionDiscipline(item, index))
    },
    enabled: searchTrigger > 0,
  })

  // Measure Table Height
  useEffect(() => {
    const el = tableWrapperRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setTableBodyHeight(el.clientHeight))
    observer.observe(el)
    setTableBodyHeight(el.clientHeight)
    return () => observer.disconnect()
  }, [])

  const filteredData = useMemo(() => {
    let result = disciplineList

    result = result.filter(e => {
      return Object.entries(tableFilters).every(([key, values]) => {
        if (!values || (values as any).length === 0) return true
        const searchValues = values as string[]
        let cellValue = String((e as any)[key] || '')

        // Special handling for dates to allow searching by formatted string
        if (['disciplineStartDate', 'disciplineEndDate', 'decidedDate', 'birthday', 'dateComeIn'].includes(key)) {
          cellValue = formatDate(cellValue)
        }

        return searchValues.some(val =>
          cellValue.toLowerCase().includes(String(val).toLowerCase())
        )
      })
    })

    return result
  }, [disciplineList, tableFilters])

  const stats = useMemo(() => {
    return {
      total: filteredData.length
    }
  }, [filteredData])

  const paginatedData = useMemo(() => {
    return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  }, [filteredData, currentPage, pageSize])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [tableFilters])

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(t.union.discipline.columns.personId), dataIndex: 'personId', key: 'personId', width: 100, fixed: 'left' as const,
        sorter: (a: UnionDisciplineData, b: UnionDisciplineData) => (a.personId || '').localeCompare(b.personId || ''),
        ...renderSearchFilter('Tìm số thẻ...')
      },
      {
        title: renderHeader(t.union.discipline.columns.personName), dataIndex: 'personName', key: 'personName', width: 180, fixed: 'left' as const,
        sorter: (a: UnionDisciplineData, b: UnionDisciplineData) => (a.personName || '').localeCompare(b.personName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.discipline.columns.factory), dataIndex: 'factory', key: 'factory', width: 100,
        ...renderSearchFilter('Tìm xưởng...')
      },
      {
        title: renderHeader(t.union.discipline.columns.department), dataIndex: 'departmentId', key: 'departmentId', width: 150,
        ...renderSearchFilter('Tìm đơn vị...')
      },
      {
        title: renderHeader(t.union.discipline.columns.departmentOldId), dataIndex: 'departmentOldId', key: 'departmentOldId', width: 150,
        ...renderSearchFilter('Tìm bộ phận cũ...')
      },
      {
        title: renderHeader(t.union.discipline.columns.disciplineName), dataIndex: 'disciplineName', key: 'disciplineName', width: 250,
        ...renderSearchFilter('Tìm tên kỷ luật...')
      },
      {
        title: renderHeader(t.union.discipline.columns.reasonName), dataIndex: 'reasonName', key: 'reasonName', width: 180,
        ...renderSearchFilter('Tìm lý do...')
      },
      {
        title: renderHeader(t.union.discipline.columns.disciplineContent),
        dataIndex: 'disciplineContent',
        key: 'disciplineContent',
        width: 300,
        ellipsis: true,
        ...renderSearchFilter('Tìm nội dung...')
      },
      {
        title: renderHeader(t.union.discipline.columns.startDate),
        dataIndex: 'disciplineStartDate',
        key: 'disciplineStartDate',
        width: 120,
        align: 'center' as const,
        render: (v: string) => formatDate(v),
        ...renderDateFilter()
      },
      {
        title: renderHeader(t.union.discipline.columns.endDate),
        dataIndex: 'disciplineEndDate',
        key: 'disciplineEndDate',
        width: 120,
        align: 'center' as const,
        render: (v: string) => formatDate(v),
        ...renderDateFilter()
      },
      {
        title: renderHeader(t.union.discipline.columns.decisionNo), dataIndex: 'decidedNumber', key: 'decidedNumber', width: 140,
        ...renderSearchFilter('Tìm số QĐ...')
      },
      {
        title: renderHeader(t.union.discipline.columns.decisionDate),
        dataIndex: 'decidedDate',
        key: 'decidedDate',
        width: 120,
        align: 'center' as const,
        render: (v: string) => formatDate(v),
        ...renderDateFilter()
      },
      {
        title: renderHeader(t.union.discipline.columns.monthDecided),
        dataIndex: 'monthDecided',
        key: 'monthDecided',
        width: 100,
        align: 'center' as const
      },
      {
        title: renderHeader(t.union.discipline.columns.yearDecided),
        dataIndex: 'yearDecided',
        key: 'yearDecided',
        width: 100,
        align: 'center' as const
      },
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [t, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns)
  const tableColumns = visibleColumns.map(col => col)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)

  const handleSearch = () => {
    setActiveYear(year)
    setSearchTrigger(prev => prev + 1)
    setCurrentPage(1)
  }

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      message.warning(t.union.common.noDataToExport)
      return
    }
    setIsExporting(true)
    try {
      const { downloadExcelWithSavedConfig } = await import('@/shared/utils/excelExport')
      const dataWithSTT = filteredData.map((item, index) => ({
        stt: index + 1,
        ...item
      })) as any[]

      const colsData = [
        { field: 'stt', headerName: 'STT', width: 50 },
        ...tableColumns.map(c => ({
          field: String(c.dataIndex || c.key),
          headerName: typeof c.title === 'string'
            ? c.title.replace(/\n/g, ' ')
            : (Array.isArray((c.title as any)?.props?.children)
              ? (c.title as any).props.children.map((child: any) => child?.props?.children).filter((t: any) => typeof t === 'string').join(' ')
              : ((c.title as any)?.props?.children?.props?.children || String(c.dataIndex || c.key))),
          width: (parseFloat(String(c.width)) || 100)
        }))
      ]

      await downloadExcelWithSavedConfig(
        dataWithSTT,
        colsData,
        `KyLuat_${year}_${dayjs().format('YYYYMMDD')}`,
        { sheetName: 'Discipline' }
      )

      message.success(t.union.common.exportSuccess)
    } catch (error) {
      message.error(t.union.common.exportFailed)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      {/* Toolbar */}
      <div className="shrink-0 px-4 py-1.5 flex items-center border-b border-gray-200 bg-white z-10 gap-2 overflow-x-auto">
        {renderVisibilityControl()}
        <Select
          value={year}
          onChange={setYear}
          options={yearOptions}
          size="small"
          className="w-24 text-[12px]"
        />
        <Button
          type="primary"
          size="small"
          icon={<Search size={14} />}
          onClick={handleSearch}
          loading={isLoading}
          className="h-[30px] px-4 text-[12px] font-bold shadow-sm rounded-md"
          style={{ background: THEME_COLOR, borderColor: THEME_COLOR }}
        >
          {t.union.common.searchButton}
        </Button>
        <div className="flex-1 min-w-[20px]" />

        <Button
          size="small"
          icon={<Download size={14} />}
          className="h-[30px] px-3 text-[12px]"
          onClick={handleExportExcel}
          disabled={filteredData.length === 0 || isExporting}
          loading={isExporting}
        >
          {t.union.common.exportExcel}
        </Button>
      </div>

      {/* Table Container */}
      <div ref={tableWrapperRef} className="flex-1 min-h-0 bg-white relative">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Spin tip={t.union.common.loading || 'Đang tải...'} size="large" />
          </div>
        ) : searchTrigger > 0 && (filteredData.length > 0 || Object.values(tableFilters).some(v => (v as any)?.length > 0)) ? (
          <Table
            columns={tableColumns}
            dataSource={paginatedData}
            rowKey="rowId"
            loading={isExporting}
            size="small"
            pagination={false}
            scroll={{ x: 'max-content', y: Math.max(tableBodyHeight - 55, 100) }}
            style={{ ['--category-scroll-y' as string]: `${Math.max(tableBodyHeight - 55, 100)}px` }}
            bordered
            className="category-table"
            rowClassName="group hover:bg-blue-50/30"
            onChange={(_pagination, filters) => setTableFilters(filters as any)}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={t.union.common.noData}
                />
              )
            }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_DEFAULT}
              description={
                <span className="text-gray-400 text-[13px] font-medium">
                  {searchTrigger > 0 ? t.union.common.noData : t.union.common.pleaseSearchFirst}
                </span>
              }
            />
          </div>
        )}
      </div>

      {/* Footer / Pagination */}
      {searchTrigger > 0 && (
        <div className="shrink-0 px-4 py-1.5 bg-white border-t border-gray-200 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[13px] text-gray-500">
              <Users size={14} />
              <span>
                {t.union.common.showing}{' '}
                <strong className="text-gray-700">
                  {filteredData.length > 0 ? Math.min((currentPage - 1) * pageSize + 1, filteredData.length) : 0}-
                  {Math.min(currentPage * pageSize, filteredData.length)}
                </strong>{' '}
                {t.union.common.of} <strong className="text-gray-700">{filteredData.length}</strong>
              </span>
            </div>
            <div className="h-4 w-px bg-gray-300" />
            <div className="flex items-center gap-3 text-[12px]">
              <span className="text-blue-600 font-medium">{t.union.discipline.title}: <strong className="text-blue-700">{stats.total.toLocaleString()}</strong></span>
            </div>
          </div>

          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredData.length}
            pageSizeOptions={['50', '100', '200', '500']}
            showSizeChanger
            size="small"
            onChange={(p, s) => { setCurrentPage(p); setPageSize(s); }}
            className="custom-pagination"
          />
        </div>
      )}
    </div>
  )
})

export default UnionDisciplineListPage
