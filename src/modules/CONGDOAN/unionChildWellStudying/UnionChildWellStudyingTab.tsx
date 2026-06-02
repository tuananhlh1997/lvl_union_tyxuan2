// UTF-8
import React, { useState, useMemo, useEffect, useRef, memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, Pagination, Empty, Tooltip, App, Input, Select, Spin } from 'antd'
import { Plus, Download, Search, Users, Pencil, Trash2 } from 'lucide-react'
import { getUnionChildWellStudyingApi, type UnionChildWellStudying } from './api'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import AddUnionChildWellStudyingDialog from './AddUnionChildWellStudyingDialog'
import DeleteUnionChildWellStudyingDialog from './DeleteUnionChildWellStudyingDialog'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'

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

const UnionChildWellStudyingTab = memo(function UnionChildWellStudyingTab() {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const currentYear = new Date().getFullYear()

  const [year, setYear] = useState(currentYear.toString())

  const [activeFilters, setActiveFilters] = useState({
    year: currentYear.toString(),
    searchTrigger: 0
  })

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionChildWellStudying | null>(null)
  const [deletingRow, setDeletingRow] = useState<UnionChildWellStudying | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [tableBodyHeight, setTableBodyHeight] = useState(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: childList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionChildWellStudying', activeFilters.year, activeFilters.searchTrigger],
    queryFn: async () => {
      const response = await getUnionChildWellStudyingApi(activeFilters.year)
      return response.data.data || []
    },
    enabled: activeFilters.searchTrigger > 0,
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

  const handleSearch = () => {
    setActiveFilters({
      year: year,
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
        render: (_: any, record: UnionChildWellStudying) => (
          <div className="flex gap-1 justify-center items-center">
            <Tooltip title={t.union.common.edit}>
              <Button
                type="text"
                size="small"
                icon={<Pencil size={14} />}
                onClick={() => setEditingRow(record)}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-7 w-7 flex items-center justify-center rounded-md"
              />
            </Tooltip>
            <Tooltip title={t.union.common.delete}>
              <Button
                type="text"
                size="small"
                icon={<Trash2 size={14} />}
                danger
                onClick={() => setDeletingRow(record)}
                className="hover:bg-red-50 h-7 w-7 flex items-center justify-center rounded-md"
              />
            </Tooltip>
          </div>
        )
      },
      { title: renderHeader(t.union.childStudying.columns.personId), dataIndex: 'personId', key: 'personId', width: 100, fixed: 'left' as const, ...renderSearchFilter('Tìm số thẻ...') },
      { title: renderHeader(t.union.childStudying.columns.personName), dataIndex: 'personName', key: 'personName', width: 180, fixed: 'left' as const, ...renderSearchFilter('Tìm tên...') },
      { title: renderHeader(t.union.childStudying.columns.department), dataIndex: 'departmentCurrent', key: 'departmentCurrent', width: 150, ...renderSearchFilter('Tìm đơn vị...') },
      { title: renderHeader(t.union.childStudying.columns.zones), dataIndex: 'zones', key: 'zones', width: 100 },
      { title: renderHeader(t.union.childStudying.columns.spouseName), dataIndex: 'spouseName', key: 'spouseName', width: 180 },
      { title: renderHeader(t.union.childStudying.columns.childName), dataIndex: 'childName', key: 'childName', width: 180, ...renderSearchFilter('Tìm tên con...') },
      { title: renderHeader(t.union.childStudying.columns.birthYear), dataIndex: 'birthYear', key: 'birthYear', width: 100, align: 'center' as const },
      { title: renderHeader(t.union.childStudying.columns.class), dataIndex: 'class', key: 'class', width: 80, align: 'center' as const },
      { title: renderHeader(t.union.childStudying.columns.place), dataIndex: 'place', key: 'place', width: 180 },
      { title: renderHeader(t.union.childStudying.columns.remark), dataIndex: 'remark', key: 'remark', width: 150 },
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
    let result = childList

    if (Object.keys(tableFilters).length > 0) {
      result = result.filter(item => {
        return Object.entries(tableFilters).every(([key, filterValues]) => {
          if (!filterValues || filterValues.length === 0) return true
          const itemValue = item[key as keyof UnionChildWellStudying]
          return filterValues.some((v: any) => {
            if (typeof v === 'string') return String(itemValue).toLowerCase().includes(v.toLowerCase())
            return itemValue === v
          })
        })
      })
    }

    return result
  }, [childList, tableFilters])

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return filteredData.slice(startIndex, startIndex + pageSize)
  }, [filteredData, currentPage, pageSize])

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
      await exportToExcel(dataWithSTT, colsData, `KhenThuongConNgoan_${activeFilters.year}`, undefined)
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
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-gray-500">{t.union.childStudying.labels.year}:</span>
            <Select
              options={yearOptions}
              value={year}
              onChange={setYear}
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

      {/* Footer / Pagination */}
      {activeFilters.searchTrigger > 0 && (
        <div className="shrink-0 px-4 py-1.5 bg-white border-t border-gray-200 flex items-center justify-between z-10">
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

      <AddUnionChildWellStudyingDialog open={showAddDialog} onOpenChange={setShowAddDialog} onSuccess={handleReload} />
      <AddUnionChildWellStudyingDialog open={!!editingRow} onOpenChange={(open) => !open && setEditingRow(null)} onSuccess={handleReload} editingData={editingRow} />
      <DeleteUnionChildWellStudyingDialog open={!!deletingRow} onOpenChange={(open) => !open && setDeletingRow(null)} onSuccess={handleReload} data={deletingRow} />
    </div>
  )
})

export default UnionChildWellStudyingTab
