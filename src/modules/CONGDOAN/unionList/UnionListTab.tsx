import React, { useState, useMemo, useRef, useEffect, memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, DatePicker, App, Empty, Pagination, Input, Spin } from 'antd'
import { Download, Search, RefreshCw, Users } from 'lucide-react'
import { getUnionListApi, type UnionMember } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const THEME_COLOR = '#1677ff'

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

const UnionListTab = memo(function UnionListTab() {
  const { t } = useLanguage()
  const { message } = App.useApp()

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([dayjs().startOf('month'), dayjs()])
  const [searchTrigger, setSearchTrigger] = useState(0)
  const [searchFromDate, setSearchFromDate] = useState('')
  const [searchToDate, setSearchToDate] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [isExporting, setIsExporting] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  const { data: unionList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionList', searchTrigger],
    queryFn: async () => {
      const response = await getUnionListApi(searchFromDate, searchToDate)
      return response.data.data || []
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
    let result = unionList

    result = result.filter(e => {
      return Object.entries(tableFilters).every(([key, values]) => {
        if (!values || (values as any).length === 0) return true
        const searchValues = values as string[]
        return searchValues.some(val =>
          String((e as any)[key] || '').toLowerCase().includes(String(val).toLowerCase())
        )
      })
    })

    return result
  }, [unionList, tableFilters])

  const paginatedData = useMemo(() => {
    return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  }, [filteredData, currentPage, pageSize])

  const stats = useMemo(() => {
    return {
      total: filteredData.length,
      male: filteredData.filter(item => item.male === 'X').length,
      female: filteredData.filter(item => item.female === 'X').length
    }
  }, [filteredData])

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(t.union.list.columns.personId),
        dataIndex: 'personId',
        key: 'personId',
        width: 100,
        fixed: 'left' as const,
        sorter: (a: any, b: any) => (a.personId || '').localeCompare(b.personId || ''),
        ...renderSearchFilter('Tìm mã NV...')
      },
      {
        title: renderHeader(t.union.list.columns.personName),
        dataIndex: 'personName',
        key: 'personName',
        width: 200,
        fixed: 'left' as const,
        sorter: (a: any, b: any) => (a.personName || '').localeCompare(b.personName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.list.columns.department),
        dataIndex: 'departmentCurrent',
        key: 'departmentCurrent',
        width: 180,
        ...renderSearchFilter('Tìm bộ phận...')
      },
      {
        title: renderHeader(t.union.list.columns.nation),
        dataIndex: 'nationName',
        key: 'nationName',
        width: 100,
        filters: Array.from(new Set(unionList.map(i => i.nationName))).filter(Boolean).map(v => ({ text: v, value: v })),
        onFilter: (value: any, record: any) => record.nationName === value,
      },
      {
        title: renderHeader(t.union.list.columns.birthday),
        dataIndex: 'birthday',
        key: 'birthday',
        width: 120,
        align: 'center' as const,
        render: (val: any) => val ? dayjs(val).format('DD/MM/YYYY') : '-'
      },
      { title: renderHeader(t.union.list.columns.male), dataIndex: 'male', key: 'male', width: 80, align: 'center' as const },
      { title: renderHeader(t.union.list.columns.female), dataIndex: 'female', key: 'female', width: 80, align: 'center' as const },
      { title: renderHeader(t.union.list.columns.decisionNo), dataIndex: 'decidedNumber', key: 'decidedNumber', width: 120 },
      { title: renderHeader(t.union.list.columns.partyPosition), dataIndex: 'partyPosition', key: 'partyPosition', width: 150 },
      { title: renderHeader(t.union.list.columns.position), dataIndex: 'positionName', key: 'positionName', width: 150 },
      { title: renderHeader(t.union.list.columns.unionPosition), dataIndex: 'positionUnion', key: 'positionUnion', width: 150 },
      { title: renderHeader(t.union.list.columns.politicalLevel), dataIndex: 'politicalLevel', key: 'politicalLevel', width: 120 },
      {
        title: renderHeader(t.union.list.columns.dateJoinUnion),
        dataIndex: 'dateJoinUnion',
        key: 'dateJoinUnion',
        width: 130,
        align: 'center' as const,
        render: (val: any) => val ? dayjs(val).format('DD/MM/YYYY') : '-'
      },
      { title: renderHeader(t.union.list.columns.remark), dataIndex: 'remark', key: 'remark', width: 220 },
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [t, unionList, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns)
  const tableColumns = visibleColumns.map(col => col)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)

  const handleSearch = () => {
    if (!dateRange[0] || !dateRange[1]) {
      message.warning(t.union.common.pleaseSelectDateRange)
      return
    }
    setSearchFromDate(dateRange[0].format('YYYY-MM-DD'))
    setSearchToDate(dateRange[1].format('YYYY-MM-DD'))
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
      const dataWithSTT = filteredData.map((item, index) => ({ stt: index + 1, ...item }))

      // Helper to extract text from JSX titles
      const getExcelText = (node: any): string => {
        if (!node) return ''
        if (typeof node === 'string') return node.replace(/\n/g, ' ')
        if (Array.isArray(node)) return node.map(getExcelText).join(' ')
        if (node.props && node.props.children) return getExcelText(node.props.children)
        return ''
      }

      const colsData = [
        { field: 'stt', headerName: 'STT', width: 50 },
        ...tableColumns.map(c => {
          const field = String(c.dataIndex || c.key)
          return {
            field,
            headerName: getExcelText(c.title),
            width: (parseFloat(String(c.width)) || 100),
            valueFormatter: (val: any) => {
              if (field === 'birthday' || field === 'dateJoinUnion') {
                return val ? dayjs(val).format('DD/MM/YYYY') : ''
              }
              if (field === 'male' || field === 'female') {
                return val === 'X' ? '✕' : ''
              }
              return val
            }
          }
        })
      ]

      await downloadExcelWithSavedConfig(dataWithSTT, colsData, 'DanhSachDoanVien')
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
      <div className="shrink-0 px-4 py-1.5 flex items-center justify-between border-b border-gray-200 bg-white z-10 w-full">
        <div className="flex items-center gap-3">
          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />
          <RangePicker
            value={dateRange}
            onChange={(val: any) => setDateRange(val)}
            format="DD/MM/YYYY"
            size="small"
            className="h-[30px] w-[240px]"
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

        </div>

        <div className="flex items-center gap-2">
          <Button
            size="small"
            icon={<Download size={14} />}
            className="h-[30px] px-3 text-[12px] font-medium hover:text-emerald-600 hover:border-emerald-600 transition-colors"
            onClick={handleExportExcel}
            disabled={filteredData.length === 0 || isExporting}
            loading={isExporting}
          >
            {t.union.common.exportExcel}
          </Button>
        </div>
      </div>

      {/* Table Container */}
      <div ref={tableWrapperRef} className="flex-1 min-h-0 bg-white relative">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Spin tip={t.union.common.loading || 'Đang tải...'} size="large" />
          </div>
        ) : (searchTrigger > 0 && filteredData.length > 0) ? (
          <Table
            columns={tableColumns}
            dataSource={paginatedData}
            rowKey={(record, index) => record.personId || String(index)}
            loading={false}
            size="small"
            pagination={false}
            scroll={{ x: totalWidth, y: Math.max(tableBodyHeight - 47, 100) }}
            style={{ ['--category-scroll-y' as string]: `${Math.max(tableBodyHeight - 47, 100)}px` }}
            sticky
            bordered
            className="category-table"
            rowClassName="group hover:bg-blue-50/30"
            onChange={(_pagination, filters) => setTableFilters(filters as any)}
            locale={{ emptyText: ' ' }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_DEFAULT}
              description={
                <span className="text-gray-400 text-[13px] font-medium">
                  {searchTrigger > 0 ? t.union.common.noData : 'Vui lòng chọn ngày và nhấn Tìm kiếm'}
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
              <span className="text-blue-600 font-medium">Nam: <strong className="text-blue-700">{stats.male}</strong></span>
              <span className="text-blue-600 font-medium ml-2">Nữ: <strong className="text-blue-700">{stats.female}</strong></span>
            </div>
          </div>

          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredData.length}
            onChange={(page, size) => {
              setCurrentPage(page)
              setPageSize(size)
            }}
            showSizeChanger
            pageSizeOptions={['50', '100', '200', '500']}
            size="small"
            className="m-0"
          />
        </div>
      )}
    </div>
  )
})

export default UnionListTab
