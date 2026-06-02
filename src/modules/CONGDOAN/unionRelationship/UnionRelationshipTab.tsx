import { useState, useMemo, useRef, useEffect, memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Button, Input, App, Modal, Empty, Radio, Tooltip, Pagination, Spin } from 'antd'
import { Download, Plus, Pencil, Trash2, Search, RefreshCw, Users, UserCheck, BarChart3 } from 'lucide-react'
import { getUnionRelationshipApi, deleteUnionRelationshipApi, type UnionRelationship } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'
import AddUnionRelationshipDialog from './AddUnionRelationshipDialog'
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

interface UnionRelationshipTabProps {
  activeTab?: 'manage' | 'summary'
  onTabChange?: (tab: 'manage' | 'summary') => void
}

const UnionRelationshipTab = memo(function UnionRelationshipTab({ activeTab, onTabChange }: UnionRelationshipTabProps) {
  const { t } = useLanguage()
  const { message, modal } = App.useApp()

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [personSerialKey, setPersonSerialKey] = useState('')
  const [searchTrigger, setSearchTrigger] = useState(0)
  const [hasSearched, setHasSearched] = useState(false)

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionRelationship | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  const { data: relationshipList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionRelationship', searchTrigger, personSerialKey],
    queryFn: async () => {
      const response = await getUnionRelationshipApi(personSerialKey)
      return response.data.data || []
    },
    enabled: searchTrigger > 0 && !!personSerialKey,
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
    if (!personSerialKey.trim()) {
      message.warning(t.union.relationship.messages.pleaseEnterEmpId)
      return
    }
    setSearchTrigger(prev => prev + 1)
    setHasSearched(true)
  }

  const handleDelete = (record: UnionRelationship) => {
    modal.confirm({
      title: t.union.common.confirmDelete || 'Xác nhận xóa',
      content: t.union.relationship.dialog.deleteConfirm || 'Bạn có chắc chắn muốn xóa mối quan hệ này?',
      okText: t.union.common.delete || 'Xóa',
      cancelText: t.union.common.cancel,
      okButtonProps: { danger: true, className: 'bg-blue-600' },
      onOk: async () => {
        try {
          await deleteUnionRelationshipApi(personSerialKey, record.personRelationshipName, record.relationshipSTT)
          message.success(t.union.common.deleteSuccess || 'Xóa thành công')
          refetch()
        } catch (err: any) {
          message.error(err?.response?.data?.messageVi || t.union.common.deleteFailed || 'Xóa thất bại')
        }
      }
    })
  }

  const filteredData = useMemo(() => {
    let result = relationshipList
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
  }, [relationshipList, tableFilters])

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredData.slice(start, start + pageSize)
  }, [filteredData, currentPage, pageSize])

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(t.union.relationship.columns.actions),
        key: 'actions',
        width: 80,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (_: any, record: UnionRelationship) => (
          <div className="flex items-center justify-center gap-1">
            <Tooltip title={t.union.common.edit} mouseEnterDelay={0.2} arrow={false}>
              <Button
                type="text"
                size="small"
                icon={<Pencil size={14} />}
                className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 h-7 w-7 flex items-center justify-center rounded-md transition-colors"
                onClick={() => setEditingRow(record)}
              />
            </Tooltip>
            <Tooltip title={t.union.common.delete} mouseEnterDelay={0.2} arrow={false}>
              <Button
                type="text"
                size="small"
                icon={<Trash2 size={14} />}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-7 w-7 flex items-center justify-center rounded-md transition-colors"
                onClick={() => handleDelete(record)}
              />
            </Tooltip>
          </div>
        ),
      },
      {
        title: renderHeader('STT'),
        key: 'stt',
        width: 60,
        align: 'center' as const,
        render: (_: any, __: any, index: number) => index + 1,
      },
      {
        title: renderHeader(t.union.relationship.columns.relationName),
        dataIndex: 'relationshipName',
        key: 'relationshipName',
        width: 180,
        sorter: (a: any, b: any) => (a.relationshipName || '').localeCompare(b.relationshipName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.relationship.columns.relationType),
        dataIndex: 'personRelationshipName',
        key: 'personRelationshipName',
        width: 140,
        filters: Array.from(new Set(relationshipList.map(i => i.personRelationshipName))).map(v => ({ text: v, value: v })),
      },
      {
        title: renderHeader(t.union.relationship.columns.birthday),
        dataIndex: 'birthDay',
        key: 'birthDay',
        width: 120,
        align: 'center' as const,
      },
      {
        title: renderHeader(t.union.relationship.columns.onlyYear),
        dataIndex: 'isYearOfBirth',
        key: 'isYearOfBirth',
        width: 110,
        align: 'center' as const,
        render: (v: boolean) => v ? 'X' : '-',
      },
      {
        title: renderHeader(t.union.relationship.columns.isWorking),
        dataIndex: 'isWork',
        key: 'isWork',
        width: 110,
        align: 'center' as const,
        render: (v: boolean) => v ? 'X' : '-',
      },
      {
        title: renderHeader(t.union.relationship.columns.cardNo),
        dataIndex: 'homieId',
        key: 'homieId',
        width: 120,
      },
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [t, relationshipList, tableFilters])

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
        ...visibleColumns.filter(c => (c as any).key !== 'actions').map(c => {
          const field = String((c as any).dataIndex || (c as any).key)
          return {
            field,
            headerName: getExcelText(c.title),
            width: (parseFloat(String(c.width)) || 100),
            valueFormatter: (val: any) => {
              if (field === 'isYearOfBirth' || field === 'isWork') {
                return val ? '✕' : ''
              }
              return val
            }
          }
        })
      ]

      await downloadExcelWithSavedConfig(dataWithSTT, exportColumns, `MoiQuanHe_${personSerialKey}_${dayjs().format('YYYYMMDD')}`)
      message.success(t.union.common.exportSuccess)
    } catch (error) {
      message.error(t.union.common.exportFailed)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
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
          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />

          <Input
            placeholder={t.union.relationship.placeholders.enterEmpId}
            prefix={<Users size={14} className="text-gray-400" />}
            value={personSerialKey}
            onChange={e => setPersonSerialKey(e.target.value)}
            onPressEnter={handleSearch}
            allowClear variant="filled"
            className="w-[180px] h-[30px] text-[12px]"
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
            type="primary"
            size="small"
            icon={<Plus size={14} />}
            onClick={() => setShowAddDialog(true)}
            disabled={!hasSearched || !personSerialKey}
            className="h-[30px] px-3 text-[12px] font-bold bg-blue-600 border-blue-600 hover:bg-blue-700 shadow-sm"
          >
            {t.union.common.add}
          </Button>

          <Button
            size="small"
            icon={<Download size={14} />}
            className="h-[30px] px-3 text-[12px] font-medium hover:text-emerald-600 hover:border-emerald-600 transition-colors"
            onClick={handleExportExcel}
            disabled={relationshipList.length === 0 || isExporting}
            loading={isExporting}
          >
            {t.union.common.exportExcel}
          </Button>
        </div>
      </div>

      <div ref={tableWrapperRef} className="flex-1 min-h-0 bg-white relative">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Spin tip={t.union.common.loading || 'Đang tải...'} size="large" />
          </div>
        ) : (searchTrigger > 0 && relationshipList.length > 0) ? (
          <Table
            columns={visibleColumns}
            dataSource={paginatedData}
            rowKey={(record, index) => `${record.relationshipSTT}-${index}`}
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
                  {searchTrigger > 0 ? t.union.common.noData : t.union.relationship.messages.pleaseEnterEmpIdSearch}
                </span>
              }
            />
          </div>
        )}
      </div>

      {searchTrigger > 0 && relationshipList.length > 0 && (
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

      <AddUnionRelationshipDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        personSerialKey={personSerialKey}
        createId={personSerialKey}
        onSuccess={() => refetch()}
      />
      <AddUnionRelationshipDialog
        open={!!editingRow}
        onOpenChange={(open) => !open && setEditingRow(null)}
        personSerialKey={personSerialKey}
        createId={personSerialKey}
        editingData={editingRow}
        onSuccess={() => refetch()}
      />
    </div>
  )
})

export default UnionRelationshipTab
