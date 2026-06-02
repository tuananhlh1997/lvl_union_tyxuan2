import React, { useState, useMemo, useEffect, useRef, memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, App, Tooltip, Empty, Pagination, Radio, Select, Spin } from 'antd'
import {
  Search,
  Download,
  Plus,
  Edit3,
  Trash2,
  Users,
  Info,
} from 'lucide-react'
import { searchUnionSituationApi, type UnionSituation } from './api'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'
import { exportToExcel } from '@/shared/utils/excelExport'
import dayjs from 'dayjs'
import AddUnionSituationDialog from './AddUnionSituationDialog'
import DeleteUnionSituationDialog from './DeleteUnionSituationDialog'
import { useLanguage } from '@/shared/i18n/useLanguage'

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

const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '-'
  return dayjs(date).format('DD/MM/YYYY')
}

interface UnionSituationTabProps {
  activeTab?: 'visit' | 'circumstance' | 'fund' | 'ballot'
  onTabChange?: (tab: 'visit' | 'circumstance' | 'fund' | 'ballot') => void
}

const UnionSituationTab = memo(function UnionSituationTab({ activeTab, onTabChange }: UnionSituationTabProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()

  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear.toString())
  const [type, setType] = useState('0')

  const [activeFilters, setActiveFilters] = useState({
    year: currentYear.toString(),
    type: '0',
    searchTrigger: 0
  })

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionSituation | null>(null)
  const [deletingRow, setDeletingRow] = useState<UnionSituation | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const typeOptions = [
    { value: '0', label: t.union.care.situationTypes.all },
    { value: '1', label: t.union.care.situationTypes.poor },
    { value: '2', label: t.union.care.situationTypes.nearPoor },
  ]

  const mapApiToSituation = (item: any): UnionSituation => ({
    personName: item.person_Name || item.personName || '',
    departmentId: item.department_ID || item.departmentId || '',
    personId: item.person_ID || item.personId || '',
    decidedNumber: item.decided_Number || item.decidedNumber || '',
    nationName: item.nation_Name || item.nationName || '',
    male: item.male || '',
    female: item.female || '',
    birthday: item.birthday || '',
    positionName: item.position_Name || item.positionName || '',
    positionUnion: item.position_Union || item.positionUnion || '',
    dateComeIn: item.date_Come_In || item.dateComeIn || '',
    signedContractDate: item.signed_Contract_Date || item.signedContractDate || '',
    dateJoinUnion: item.date_Join_Union || item.dateJoinUnion || '',
    poor: item.poor || '',
    nearPoor: item.nearPoor || '',
    monthYear: item.month_Year || item.monthYear || '',
  })

  const { data: situationList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionSituation', activeFilters.year, activeFilters.type, activeFilters.searchTrigger],
    queryFn: async () => {
      const response = await searchUnionSituationApi(activeFilters.year, Number(activeFilters.type))
      const data = Array.isArray(response.data.data) ? response.data.data : []
      return data.map(mapApiToSituation)
    },
    enabled: activeFilters.searchTrigger > 0,
  })

  useEffect(() => {
    const el = tableWrapperRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setTableBodyHeight(el.clientHeight))
    observer.observe(el)
    setTableBodyHeight(el.clientHeight)
    return () => observer.disconnect()
  }, [])

  const handleSearch = () => {
    setActiveFilters({
      year: year,
      type: type,
      searchTrigger: activeFilters.searchTrigger + 1
    })
    setCurrentPage(1)
  }

  const handleReload = () => {
    handleSearch()
  }

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(t.union.common.actions),
        key: 'actions',
        width: 80,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (_: any, record: UnionSituation) => (
          <div className="flex gap-1 justify-center items-center">
            <Tooltip title={t.union.common.edit}>
              <Button
                type="text"
                size="small"
                icon={<Edit3 size={14} />}
                onClick={() => setEditingRow(record)}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              />
            </Tooltip>
            <Tooltip title={t.union.common.delete}>
              <Button
                type="text"
                size="small"
                icon={<Trash2 size={14} />}
                danger
                onClick={() => setDeletingRow(record)}
                className="hover:bg-red-50"
              />
            </Tooltip>
          </div>
        )
      },
      { title: renderHeader(t.union.care.columns.personId), dataIndex: 'personId', key: 'personId', width: 100, fixed: 'left' as const, ...renderSearchFilter('Tìm số thẻ...') },
      { title: renderHeader(t.union.care.columns.personName), dataIndex: 'personName', key: 'personName', width: 180, fixed: 'left' as const, ...renderSearchFilter('Tìm tên...') },
      { title: renderHeader(t.union.care.columns.department), dataIndex: 'departmentId', key: 'departmentId', width: 150, ...renderSearchFilter('Tìm đơn vị...') },
      { title: renderHeader(t.union.care.columns.decisionNo), dataIndex: 'decidedNumber', key: 'decidedNumber', width: 110 },
      { title: renderHeader(t.union.care.columns.nation), dataIndex: 'nationName', key: 'nationName', width: 100 },
      {
        title: renderHeader(t.union.care.columns.male),
        dataIndex: 'male',
        key: 'male',
        width: 70,
        align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-gray-700">✓</span> : ''
        }
      },
      {
        title: renderHeader(t.union.care.columns.female),
        dataIndex: 'female',
        key: 'female',
        width: 70,
        align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-pink-600">✓</span> : ''
        }
      },
      { title: renderHeader(t.union.care.columns.birthday), dataIndex: 'birthday', key: 'birthday', width: 110, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.position), dataIndex: 'positionName', key: 'positionName', width: 150 },
      { title: renderHeader(t.union.care.columns.unionPosition), dataIndex: 'positionUnion', key: 'positionUnion', width: 150 },
      { title: renderHeader(t.union.care.columns.dateComeIn), dataIndex: 'dateComeIn', key: 'dateComeIn', width: 120, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.signedDate), dataIndex: 'signedContractDate', key: 'signedContractDate', width: 120, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.dateJoinUnion), dataIndex: 'dateJoinUnion', key: 'dateJoinUnion', width: 120, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.situationTypes.poor), dataIndex: 'poor', key: 'poor', width: 80, align: 'center' as const, render: (v: any) => v ? '✕' : '' },
      { title: renderHeader(t.union.care.situationTypes.nearPoor), dataIndex: 'nearPoor', key: 'nearPoor', width: 80, align: 'center' as const, render: (v: any) => v ? '✕' : '' },
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [t, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns)
  const tableColumns = visibleColumns.map(col => col)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)

  const filteredData = useMemo(() => {
    let result = situationList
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
  }, [situationList, tableFilters])

  const paginatedData = useMemo(() => {
    return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  }, [filteredData, currentPage, pageSize])

  const stats = useMemo(() => ({
    total: filteredData.length,
    poor: filteredData.filter(i => i.poor).length,
    nearPoor: filteredData.filter(i => i.nearPoor).length,
    khmer: filteredData.filter(i => String(i.nationName || '').toLowerCase().includes('khmer')).length
  }), [filteredData])

  const handleExport = async () => {
    if (filteredData.length === 0) {
      message.warning(t.union.common.noDataToExport)
      return
    }
    setIsExporting(true)
    try {
      const dataWithSTT = filteredData.map((item, index) => ({ stt: index + 1, ...item }))
      const colsData = [
        { field: 'stt', headerName: 'STT', width: 50 },
        ...tableColumns.map(c => ({
          field: String(c.dataIndex || c.key),
          headerName: typeof c.title === 'string' ? c.title : (String(c.dataIndex || c.key)),
          width: parseFloat(String(c.width)) || 100
        }))
      ]
      await exportToExcel(dataWithSTT, colsData, `HoanCanh_${activeFilters.year}`, undefined)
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
            <>
              <Radio.Group
                size="small"
                buttonStyle="solid"
                value={activeTab}
                onChange={(e) => {
                  onTabChange?.(e.target.value)
                  // Clear local search state when switching tabs
                  setActiveFilters(prev => ({
                    ...prev,
                    searchTrigger: 0
                  }))
                }}
                className="hrm-radio-group-modern"
              >
                <Radio.Button value="visit" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <span>{t.union.care.visitTab}</span>
                </Radio.Button>
                <Radio.Button value="circumstance" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <span>{t.union.care.situationTab}</span>
                </Radio.Button>
                <Radio.Button value="fund" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <span>{t.union.care.goldHeartTab}</span>
                </Radio.Button>
                <Radio.Button value="ballot" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <span>{t.union.care.ratingTab}</span>
                </Radio.Button>
              </Radio.Group>
              <div className="w-px h-4 bg-gray-300 mx-1" />
            </>
          )}

          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />

          <div className="flex items-center gap-2">
            <span className="text-[12px] text-gray-500">{t.union.common.year}:</span>
            <Select
              options={yearOptions}
              value={year}
              onChange={setYear}
              size="small"
              className="w-24 h-[30px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[12px] text-gray-500">Loại:</span>
            <Select
              options={typeOptions}
              value={type}
              onChange={setType}
              size="small"
              className="w-40 h-[30px]"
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
            {t.union.common.search}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="primary"
            size="small"
            icon={<Plus size={14} />}
            onClick={() => setShowAddDialog(true)}
            className="h-[30px] px-3 text-[12px] font-bold bg-blue-600 border-blue-600 hover:bg-blue-700 shadow-sm"
          >
            {t.union.common.add}
          </Button>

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
      <div ref={tableWrapperRef} className="flex-1 overflow-hidden bg-white relative">
        {isLoading ? (
          <div className="h-full flex items-center justify-center bg-white">
            <Spin size="large" tip={t.union.common.loading} />
          </div>
        ) : (activeFilters.searchTrigger > 0 && (filteredData.length > 0 || Object.values(tableFilters).some(v => (v as any)?.length > 0))) ? (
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
                  {activeFilters.searchTrigger > 0 ? t.union.common.noData : t.union.common.pleaseSearchFirst}
                </span>
              }
            />
          </div>
        )}
      </div>

      {/* Footer / Stats */}
      {activeFilters.searchTrigger > 0 && (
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
              <span className="text-blue-600 font-medium">{t.union.care.situationStats.totalPoor}: <strong className="text-blue-700">{stats.poor.toLocaleString()}</strong></span>
              <span className="text-orange-600 font-medium">{t.union.care.situationStats.totalNearPoor}: <strong className="text-orange-700">{stats.nearPoor.toLocaleString()}</strong></span>
              <span className="text-emerald-600 font-medium">{t.union.care.situationStats.totalKhmer} <strong className="text-emerald-700">{stats.khmer.toLocaleString()}</strong></span>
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

      <AddUnionSituationDialog open={showAddDialog} onOpenChange={setShowAddDialog} onSuccess={handleReload} />
      <AddUnionSituationDialog open={!!editingRow} onOpenChange={(open) => !open && setEditingRow(null)} onSuccess={handleReload} editingData={editingRow} />
      <DeleteUnionSituationDialog open={!!deletingRow} onOpenChange={(open) => !open && setDeletingRow(null)} onSuccess={handleReload} data={deletingRow} />
    </div>
  )
})

export default UnionSituationTab
