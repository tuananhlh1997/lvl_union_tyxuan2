import { useState, useMemo, useRef, useEffect, memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, Input, App, Empty, Radio, Select, Tooltip, Pagination, Spin } from 'antd'
import { Download, Search, RefreshCw, Users, Calendar, UserCheck, BarChart3 } from 'lucide-react'
import { getUnionRelationshipSummaryApi, type UnionRelationshipSummary } from './UnionRelationshipSummaryApi'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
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

interface UnionRelationshipSummaryTabProps {
  activeTab?: 'manage' | 'summary'
  onTabChange?: (tab: 'manage' | 'summary') => void
}

const UnionRelationshipSummaryTab = memo(function UnionRelationshipSummaryTab({ activeTab, onTabChange }: UnionRelationshipSummaryTabProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [startYear, setStartYear] = useState(currentYear.toString())
  const [endYear, setEndYear] = useState(currentYear.toString())

  const [activeFilters, setActiveFilters] = useState({
    startYear: currentYear.toString(),
    endYear: currentYear.toString(),
    searchTrigger: 0
  })

  const [isExporting, setIsExporting] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  const yearOptions = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: summaryList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionRelationshipSummary', activeFilters.startYear, activeFilters.endYear, activeFilters.searchTrigger],
    queryFn: async () => {
      const response = await getUnionRelationshipSummaryApi(Number(activeFilters.startYear), Number(activeFilters.endYear))
      return response.data.data || []
    },
    enabled: activeFilters.searchTrigger > 0,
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

  const handleSearch = () => {
    if (Number(startYear) > Number(endYear)) {
      message.error(t.union.relationship.messages.startYearGreaterThanEnd)
      return
    }
    setActiveFilters({
      startYear,
      endYear,
      searchTrigger: activeFilters.searchTrigger + 1
    })
  }

  const filteredData = useMemo(() => {
    let result = summaryList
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
  }, [summaryList, tableFilters])

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredData.slice(start, start + pageSize)
  }, [filteredData, currentPage, pageSize])

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader('STT'),
        key: 'stt',
        width: 60,
        align: 'center' as const,
        render: (_: any, __: any, index: number) => index + 1,
      },
      {
        title: renderHeader(t.union.relationship.columns.personId),
        dataIndex: 'personId',
        key: 'personId',
        width: 100,
        align: 'center' as const,
        sorter: (a: any, b: any) => (a.personId || '').localeCompare(b.personId || ''),
      },
      {
        title: renderHeader(t.union.relationship.columns.personName),
        dataIndex: 'personName',
        key: 'personName',
        width: 160,
        sorter: (a: any, b: any) => (a.personName || '').localeCompare(b.personName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.relationship.columns.department),
        dataIndex: 'departmentCurrent',
        key: 'departmentCurrent',
        width: 140,
        filters: Array.from(new Set(summaryList.map(i => i.departmentCurrent))).map(v => ({ text: v, value: v })),
      },
      {
        title: renderHeader(t.union.relationship.columns.spouseName),
        dataIndex: 'spouseName',
        key: 'spouseName',
        width: 160,
      },
      {
        title: renderHeader(t.union.relationship.columns.householdId),
        dataIndex: 'homieId',
        key: 'homieId',
        width: 110,
        align: 'center' as const,
      },
      {
        title: renderHeader(t.union.relationship.columns.childName),
        dataIndex: 'childName',
        key: 'childName',
        width: 160,
      },
      {
        title: renderHeader(t.union.relationship.columns.birthYear),
        dataIndex: 'birthYear',
        key: 'birthYear',
        width: 100,
        align: 'center' as const,
      },
      {
        title: renderHeader(t.union.relationship.columns.remark),
        dataIndex: 'remark',
        key: 'remark',
        width: 180,
      },
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [t, summaryList, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)

  const handleExportExcel = async () => {
    try {
      setIsExporting(true)
      const { downloadExcelWithSavedConfig } = await import('@/shared/utils/excelExport')
      const dataWithSTT = filteredData.map((item, index) => ({
        ...item,
        stt: index + 1
      }))

      // Helper to extract text from JSX titles
      const getExcelText = (node: any): string => {
        if (!node) return ''
        if (typeof node === 'string') return node.replace(/\n/g, ' ')
        if (Array.isArray(node)) return node.map(getExcelText).join(' ')
        if (node.props && node.props.children) return getExcelText(node.props.children)
        return ''
      }

      const exportColumns = [
        { field: 'stt', headerName: 'STT', width: 60 },
        ...visibleColumns.map(c => ({
          field: String(c.dataIndex || c.key),
          headerName: getExcelText(c.title),
          width: (parseFloat(String(c.width)) || 100),
          valueFormatter: (val: any) => val
        }))
      ]

      await downloadExcelWithSavedConfig(dataWithSTT, exportColumns, `BaoCaoMoiQuanHe_${activeFilters.startYear}_${activeFilters.endYear}_${dayjs().format('YYYYMMDD')}`)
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
          {onTabChange && (
            <Radio.Group
              size="small"
              buttonStyle="solid"
              value={activeTab}
              onChange={(e) => onTabChange(e.target.value)}
              className="hrm-radio-group-modern"
            >
              <Radio.Button value="manage" className="h-[30px] leading-[28px] text-[12px] font-medium px-4">
                <div className="flex items-center gap-1.5">
                  <UserCheck size={14} />
                  <span>{t.union.relationship.detailTab}</span>
                </div>
              </Radio.Button>
              <Radio.Button value="summary" className="h-[30px] leading-[28px] text-[12px] font-medium px-4">
                <div className="flex items-center gap-1.5">
                  <BarChart3 size={14} />
                  <span>{t.union.relationship.summaryTab}</span>
                </div>
              </Radio.Button>
            </Radio.Group>
          )}
          <div className="w-px h-4 bg-gray-300 mx-1" />
          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-gray-500">{t.union.relationship.labels.fromBirthYear}:</span>
            <Select
              options={yearOptions}
              value={startYear}
              onChange={setStartYear}
              size="small"
              className="w-24 h-[30px]"
              variant="filled"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-gray-500">{t.union.relationship.labels.toBirthYear}:</span>
            <Select
              options={yearOptions}
              value={endYear}
              onChange={setEndYear}
              size="small"
              className="w-24 h-[30px]"
              variant="filled"
            />
          </div>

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
        ) : (activeFilters.searchTrigger > 0 && summaryList.length > 0) ? (
          <Table
            columns={visibleColumns}
            dataSource={paginatedData}
            rowKey={(record, index) => `${record.personId}-${index}`}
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
                  {activeFilters.searchTrigger > 0 ? t.union.common.noData : 'Vui lòng chọn năm và loại, sau đó nhấn "Tìm kiếm"'}
                </span>
              }
            />
          </div>
        )}
      </div>

      {/* Footer / Summary */}
      {activeFilters.searchTrigger > 0 && summaryList.length > 0 && (
        <div className="shrink-0 px-4 py-1.5 bg-white border-t border-gray-200 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[13px] text-gray-500">
              <Users size={14} />
              <span>
                {t.union.common.showing}{' '}
                <strong className="text-gray-700">
                  {filteredData.length > 0 ? Math.min((currentPage - 1) * pageSize + 1, filteredData.length) : 0} - {Math.min(currentPage * pageSize, filteredData.length)}
                </strong>{' '}
                / <strong className="text-gray-700">{filteredData.length}</strong>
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
    </div>
  )
})

export default UnionRelationshipSummaryTab
