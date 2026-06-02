import { useState, useMemo, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, Pagination, Empty, App, Input, Select, Spin } from 'antd'
import { Download, Search, RefreshCw, Users, Users2 } from 'lucide-react'
import { getUnionLeadersApi, type UnionLeader } from './api'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'

import dayjs from 'dayjs'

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

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export default function UnionLeadersTab() {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const currentYear = new Date().getFullYear()
  const [fromYear, setFromYear] = useState(() => localStorage.getItem('unionLeaders_fromYear') || (currentYear - 5).toString())
  const [toYear, setToYear] = useState(() => localStorage.getItem('unionLeaders_toYear') || currentYear.toString())

  const [searchTrigger, setSearchTrigger] = useState(0)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [isExporting, setIsExporting] = useState(false)
  const [tableBodyHeight, setTableBodyHeight] = useState(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    localStorage.setItem('unionLeaders_fromYear', fromYear)
    localStorage.setItem('unionLeaders_toYear', toYear)
  }, [fromYear, toYear])

  const yearOptions = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => {
      const y = currentYear - i + 2
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: leadersList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionLeaders', searchTrigger],
    queryFn: async () => {
      const response = await getUnionLeadersApi(Number(fromYear), Number(toYear))
      return response.data.data || []
    },
    enabled: searchTrigger > 0,
  })

  useEffect(() => {
    const wrapper = tableWrapperRef.current
    if (!wrapper) return
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setTableBodyHeight(entry.contentRect.height)
      }
    })
    resizeObserver.observe(wrapper)
    return () => resizeObserver.disconnect()
  }, [])

  const filteredData = useMemo(() => {
    let result = leadersList

    if (Object.keys(tableFilters).length > 0) {
      result = result.filter(item => {
        return Object.entries(tableFilters).every(([key, filterValues]) => {
          if (!filterValues || filterValues.length === 0) return true
          const itemValue = item[key as keyof UnionLeader]
          return filterValues.some((v: any) => String(itemValue).toLowerCase().includes(String(v).toLowerCase()))
        })
      })
    }

    return result
  }, [leadersList, tableFilters])

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return filteredData.slice(startIndex, startIndex + pageSize)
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
        title: renderHeader(t.union.leaders.columns.personId),
        dataIndex: 'personId',
        key: 'personId',
        width: 100,
        fixed: 'left' as const,
        sorter: (a: any, b: any) => (a.personId || '').localeCompare(b.personId || ''),
        ...renderSearchFilter('Tìm mã NV...')
      },
      {
        title: renderHeader(t.union.leaders.columns.personName),
        dataIndex: 'personName',
        key: 'personName',
        width: 180,
        fixed: 'left' as const,
        sorter: (a: any, b: any) => (a.personName || '').localeCompare(b.personName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.leaders.columns.department),
        dataIndex: 'departmentCurrent',
        key: 'departmentCurrent',
        width: 150,
        ...renderSearchFilter('Tìm bộ phận...')
      },
      {
        title: renderHeader(t.union.leaders.columns.nation),
        dataIndex: 'nationName',
        key: 'nationName',
        width: 100,
      },
      {
        title: renderHeader(t.union.leaders.columns.birthday),
        dataIndex: 'birthday',
        key: 'birthday',
        width: 120,
        align: 'center' as const,
        render: (val: any) => formatDate(val)
      },
      { title: renderHeader(t.union.leaders.columns.male), dataIndex: 'male', key: 'male', width: 70, align: 'center' as const },
      { title: renderHeader(t.union.leaders.columns.female), dataIndex: 'female', key: 'female', width: 70, align: 'center' as const },
      { title: renderHeader(t.union.leaders.columns.position), dataIndex: 'positionName', key: 'positionName', width: 150 },
      { title: renderHeader(t.union.leaders.columns.unionPosition), dataIndex: 'positionUnion', key: 'positionUnion', width: 150 },
      {
        title: renderHeader(t.union.leaders.columns.appointmentDate),
        dataIndex: 'appointmentDate',
        key: 'appointmentDate',
        width: 130,
        align: 'center' as const,
        render: (val: any) => formatDate(val)
      },
      { title: renderHeader(t.union.leaders.columns.education), dataIndex: 'education', key: 'education', width: 100 },
      { title: renderHeader(t.union.leaders.columns.specialize), dataIndex: 'qualification', key: 'qualification', width: 150 },
      { title: renderHeader(t.union.leaders.columns.politicalLevel), dataIndex: 'politicalLevel', key: 'politicalLevel', width: 120 },
      {
        title: renderHeader(t.union.leaders.columns.dateComeIn),
        dataIndex: 'dateComeIn',
        key: 'dateComeIn',
        width: 130,
        align: 'center' as const,
        render: (val: any) => formatDate(val)
      },
      {
        title: renderHeader(t.union.leaders.columns.dateJoinUnion),
        dataIndex: 'dateJoinUnion',
        key: 'dateJoinUnion',
        width: 130,
        align: 'center' as const,
        render: (val: any) => formatDate(val)
      },
      { title: renderHeader(t.union.leaders.columns.phone), dataIndex: 'phoneNumber', key: 'phoneNumber', width: 120 },
      { title: renderHeader(t.union.leaders.columns.remark), dataIndex: 'remark', key: 'remark', width: 150 },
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
    if (Number(fromYear) > Number(toYear)) {
      message.error('Năm bắt đầu không được lớn hơn năm kết thúc')
      return
    }
    setSearchTrigger(prev => prev + 1)
    setCurrentPage(1)
  }

  const handleExport = async () => {
    const dataToExport = filteredData.length > 0 ? filteredData : leadersList
    if (dataToExport.length === 0) {
      message.warning(t.union.common.noDataToExport)
      return
    }
    setIsExporting(true)
    try {
      const { downloadExcelWithSavedConfig } = await import('@/shared/utils/excelExport')
      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))

      // Helper to extract text from JSX titles
      const getExcelText = (node: any): string => {
        if (!node) return ''
        if (typeof node === 'string') return node.replace(/\n/g, ' ')
        if (Array.isArray(node)) return node.map(getExcelText).join(' ')
        if (node.props && node.props.children) return getExcelText(node.props.children)
        return ''
      }

      const columnsData = [
        { field: 'stt', headerName: 'STT', width: 60 },
        ...tableColumns.map(c => {
          const field = String(c.dataIndex || c.key)
          return {
            field,
            headerName: getExcelText(c.title),
            width: (parseFloat(String(c.width)) || 100),
            valueFormatter: (val: any) => {
              if (field === 'birthday' || field === 'appointmentDate' || field === 'dateComeIn' || field === 'dateJoinUnion') {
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

      await downloadExcelWithSavedConfig(dataWithSTT, columnsData, t.union.leaders.title)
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
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-gray-500">Từ năm:</span>
            <Select
              options={yearOptions}
              value={fromYear}
              onChange={setFromYear}
              size="small"
              className="w-24 h-[30px]"
            />
            <span className="text-xs font-medium text-gray-500">Đến năm:</span>
            <Select
              options={yearOptions}
              value={toYear}
              onChange={setToYear}
              size="small"
              className="w-24 h-[30px]"
            />
          </div>

          <div className="w-px h-4 bg-gray-300 mx-1" />
          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />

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
            onClick={handleExport}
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
            rowKey={(record) => `${record.personId}-${record.appointmentDate}`}
            loading={isExporting}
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
                  {searchTrigger > 0 ? t.union.common.noData : 'Vui lòng chọn năm, sau đó nhấn "Tìm kiếm"'}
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
            <div className="flex items-center gap-4 text-[12px]">
              <div className="flex items-center gap-1.5">
                <Users2 size={14} className="text-blue-500" />
                <span className="text-gray-600">Nam: <strong className="text-blue-600">{stats.male}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users2 size={14} className="text-pink-500" />
                <span className="text-gray-600">Nữ: <strong className="text-pink-600">{stats.female}</strong></span>
              </div>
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
}
