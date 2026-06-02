import React, { useState, useEffect, useRef, useMemo, memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, Input, App, Empty, Pagination, Select, Spin } from 'antd'
import { Download, Search, RefreshCw, Upload, Users } from 'lucide-react'
import { getUnionRewardByYearsApi, downloadUnionRewardTemplateApi, type UnionReward } from './api'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import BulkImportRewardDialog from './BulkImportRewardDialog'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { mapApiResponse } from '@/shared/utils/apiMapper'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'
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

const UnionRewardTab = memo(function UnionRewardTab() {
  const { t } = useLanguage()
  const { message } = App.useApp()

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [startYear, setStartYear] = useState(currentYear.toString())
  const [endYear, setEndYear] = useState(currentYear.toString())

  const [searchTrigger, setSearchTrigger] = useState(0)
  const [searchStartYear, setSearchStartYear] = useState('')
  const [searchEndYear, setSearchEndYear] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  const [isExporting, setIsExporting] = useState(false)
  const [showImportDialog, setShowImportDialog] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), []
  )

  const { data: rewardList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionReward', searchTrigger],
    queryFn: async () => {
      const response = await getUnionRewardByYearsApi(Number(searchStartYear), Number(searchEndYear))
      const rawData = Array.isArray(response.data?.data) ? response.data.data : []
      return rawData.map((item: any) => mapApiResponse<UnionReward>(item))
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

  const yearColumns = useMemo(() => {
    if (searchTrigger === 0) return []
    const start = Number(searchStartYear)
    const end = Number(searchEndYear)
    const cols: string[] = []
    for (let year = start; year <= end; year++) {
      cols.push(`_${year}`)
    }
    return cols
  }, [searchStartYear, searchEndYear, searchTrigger])

  const filteredData = useMemo(() => {
    let result = [...rewardList]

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
  }, [rewardList, tableFilters])

  const paginatedData = useMemo(() => {
    return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  }, [filteredData, currentPage, pageSize])

  const columns = useMemo(() => {
    const baseCols: any[] = [
      {
        title: renderHeader(t.union.reward.columns.personId), dataIndex: 'personId', key: 'personId', width: 100, fixed: 'left' as const,
        sorter: (a: UnionReward, b: UnionReward) => (a.personId || '').localeCompare(b.personId || ''),
        ...renderSearchFilter('Tìm số thẻ...')
      },
      {
        title: renderHeader(t.union.reward.columns.personName), dataIndex: 'personName', key: 'personName', width: 200, fixed: 'left' as const,
        sorter: (a: UnionReward, b: UnionReward) => (a.personName || '').localeCompare(b.personName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.reward.columns.department), dataIndex: 'departmentCurrent', key: 'departmentCurrent', width: 180,
        ...renderSearchFilter('Tìm đơn vị...')
      },
      {
        title: renderHeader(t.union.reward.columns.position), dataIndex: 'positionName', key: 'positionName', width: 150,
        ...renderSearchFilter('Tìm chức vụ...')
      },
      {
        title: renderHeader(t.union.reward.columns.unionPosition), dataIndex: 'positionUnion', key: 'positionUnion', width: 150,
        ...renderSearchFilter('Tìm chức vụ đoàn...')
      },
    ]

    yearColumns.forEach(year => {
      baseCols.push({
        title: renderHeader(year.replace('_', '')),
        dataIndex: year,
        key: year,
        width: 120,
        ...renderSearchFilter(`Tìm ${year.replace('_', '')}...`)
      })
    })

    return baseCols.map(col => ({
      ...col,
      filteredValue: tableFilters[col.key || col.dataIndex] || null
    }))
  }, [yearColumns, t, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns)
  const tableColumns = visibleColumns.map(col => col)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)

  const handleSearch = () => {
    if (Number(startYear) > Number(endYear)) {
      message.error(t.union.reward.messages.startYearGreaterThanEnd)
      return
    }
    setSearchStartYear(startYear)
    setSearchEndYear(endYear)
    setSearchTrigger(prev => prev + 1)
    setCurrentPage(1)
  }

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      message.warning(t.union.reward.messages.noDataToExport)
      return
    }
    setIsExporting(true)
    try {
      const { downloadExcelWithSavedConfig } = await import('@/shared/utils/excelExport')
      const dataWithSTT = filteredData.map((item, index) => ({ stt: index + 1, ...item }))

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
        `KhenThuong_${searchStartYear}_${searchEndYear}_${dayjs().format('YYYYMMDD')}`,
        { sheetName: 'Rewards' }
      )

      message.success(t.union.common.exportSuccess)
    } catch (error) {
      message.error(t.union.common.exportFailed)
    } finally {
      setIsExporting(false)
    }
  }

  const handleDownloadTemplate = async () => {
    try {
      const response = await downloadUnionRewardTemplateApi()
      const url = window.URL.createObjectURL(new Blob([response.data as any]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'CD_KhenThuong_Mau.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      message.success(t.union.common.downloadSuccess || 'Tải mẫu thành công')
    } catch (error) {
      message.error(t.union.common.downloadFailed || 'Tải mẫu thất bại')
    }
  }

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      {/* Toolbar */}
      <div className="shrink-0 px-4 py-1.5 flex items-center border-b border-gray-200 bg-white z-10 gap-2 overflow-x-auto">
        {renderVisibilityControl()}
        <span className="text-[12px] font-medium whitespace-nowrap">{t.union.reward.labels.fromYear}:</span>
        <Select
          value={startYear}
          onChange={setStartYear}
          options={yearOptions}
          size="small"
          className="w-24 text-[12px]"
        />
        <span className="text-[12px] font-medium whitespace-nowrap ml-2">{t.union.reward.labels.toYear}:</span>
        <Select
          value={endYear}
          onChange={setEndYear}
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
          className="h-[30px] px-3 text-[12px] font-bold shadow-sm rounded-md"
          style={{ background: THEME_COLOR, borderColor: THEME_COLOR }}
        >
          {t.union.common.searchButton}
        </Button>

        <div className="flex-1 min-w-[20px]" />

        <Button
          icon={<Download size={14} />}
          onClick={handleDownloadTemplate}
          size="small"
          className="h-[30px] px-3 text-[12px] font-medium"
        >
          {t.union.reward.buttons.downloadTemplate}
        </Button>
        <Button
          icon={<Upload size={14} />}
          onClick={() => setShowImportDialog(true)}
          size="small"
          className="h-[30px] px-3 text-[12px] font-medium"
        >
          {t.union.reward.buttons.importExcel}
        </Button>
        <Button
          size="small"
          icon={<Download size={14} />}
          className="h-[30px] px-3 text-[12px]"
          onClick={handleExportExcel}
          disabled={filteredData.length === 0 || isExporting}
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
        ) : searchTrigger > 0 ? (
          <Table
            columns={tableColumns}
            dataSource={paginatedData}
            rowKey={(record, index) => record.personId || String(index)}
            loading={isExporting}
            size="small"
            pagination={false}
            scroll={{ x: totalWidth, y: Math.max(tableBodyHeight - 47, 100) }}
            style={{ ['--category-scroll-y' as string]: `${Math.max(tableBodyHeight - 47, 100)}px` }}
            bordered
            className="category-table"
            rowClassName="group hover:bg-blue-50/30"
            onChange={(_pagination, filters) => setTableFilters(filters as any)}
            locale={{
              emptyText: (
                <div className="flex flex-col items-center justify-center py-8">
                  <Empty
                    image={Empty.PRESENTED_IMAGE_DEFAULT}
                    description={
                      <span className="text-gray-400 text-[13px] font-medium">
                        {t.union.common.noData || 'Không có dữ liệu'}
                      </span>
                    }
                  />
                </div>
              )
            }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_DEFAULT}
              description={
                <span className="text-gray-400 text-[13px] font-medium">
                  {t.union.reward.messages.pleaseSelectYearSearch}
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

      <BulkImportRewardDialog
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        onSuccess={refetch}
        year={searchStartYear}
      />
    </div>
  )
})

export default UnionRewardTab
