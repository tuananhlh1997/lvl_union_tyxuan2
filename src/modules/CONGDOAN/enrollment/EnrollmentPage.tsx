import React, { useState, useEffect, useRef, useMemo, memo, startTransition } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Table, Button, Input, App, Tooltip, Popconfirm, Space, Pagination, Empty, Tag, Radio, Spin } from 'antd'
import {
  Download,
  Search,
  Plus,
  UserPlus,
  Edit3,
  Trash2,
  Users,
  Calendar,
  Filter,
  X,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Upload,
  RefreshCw,
  ListTodo
} from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useNonMembers, useJoinedMembers } from './hooks'
import { deleteUnionMemberApi, type EnrollmentMember } from './api'
import EnrollUnionMemberDialog from './EnrollUnionMemberDialog'
import BulkEnrollDialog from './BulkEnrollDialog'
import EditUnionMemberDialog from './EditUnionMemberDialog'
import BulkEditDialog from './BulkEditDialog'
import BulkImportDialog from './BulkImportDialog'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter, renderDateFilter } from '@/shared/utils/tableHelpers'
import dayjs from 'dayjs'

const THEME_COLOR = '#1677ff'

const formatDate = (date: string | null | undefined) => {
  if (!date) return ''
  return dayjs(date).format('DD/MM/YYYY')
}

const EnrollmentPage = memo(function EnrollmentPage() {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'non-members' | 'joined-members'>('non-members')

  const [activeFilters, setActiveFilters] = useState({
    activeTab: 'non-members' as 'non-members' | 'joined-members',
    searchTrigger: 0
  })

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  const { data: nonMembers = [], isLoading: loadingNon } = useNonMembers(
    activeFilters.searchTrigger,
    activeFilters.searchTrigger > 0 && activeFilters.activeTab === 'non-members'
  )
  const { data: joinedMembers = [], isLoading: loadingJoined } = useJoinedMembers(
    activeFilters.searchTrigger,
    activeFilters.searchTrigger > 0 && activeFilters.activeTab === 'joined-members'
  )

  const [selectedMembers, setSelectedMembers] = useState<EnrollmentMember[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  // Dialog states
  const [showEnrollDialog, setShowEnrollDialog] = useState(false)
  const [selectedMember, setSelectedMember] = useState<EnrollmentMember | null>(null)
  const [showBulkEnrollDialog, setShowBulkEnrollDialog] = useState(false)
  const [showBulkImportDialog, setShowBulkImportDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showBulkEditDialog, setShowBulkEditDialog] = useState(false)

  const isLoading = activeFilters.activeTab === 'non-members' ? loadingNon : loadingJoined
  const sourceData = activeFilters.activeTab === 'non-members' ? nonMembers : joinedMembers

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
    setActiveFilters({
      activeTab: activeTab,
      searchTrigger: activeFilters.searchTrigger + 1
    })
    setCurrentPage(1)
  }

  // Reload handler
  const handleReload = () => {
    queryClient.invalidateQueries({ queryKey: ['union-enrollment'] })
    handleSearch()
  }

  const handleTabChange = (newTab: 'non-members' | 'joined-members') => {
    setActiveTab(newTab)
    startTransition(() => {
      setSelectedMembers([])
      setCurrentPage(1)
      setTableFilters({})
      // Clear search filters and table data when switching tabs
      setActiveFilters({
        activeTab: newTab,
        searchTrigger: 0
      })
    })
  }

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [tableFilters])

  const filteredData = useMemo(() => {
    return sourceData.filter(e => {
      return Object.entries(tableFilters).every(([key, values]) => {
        if (!values || (values as any).length === 0) return true
        const searchValues = values as string[]
        let dataValue = ''
        if (key === 'remark') {
          dataValue = String(e.remark || e.notJoinedReason || '')
        } else {
          const rawValue = (e as any)[key]
          dataValue = rawValue !== null && rawValue !== undefined ? String(rawValue) : ''
        }

        // Special handling for dates to allow searching by formatted string
        if (['birthday', 'dateJoinUnion'].includes(key)) {
          dataValue = formatDate(dataValue)
        }

        return searchValues.some(val =>
          dataValue.toLowerCase().trim().includes(String(val).toLowerCase().trim())
        )
      })
    })
  }, [sourceData, tableFilters])

  const paginatedData = useMemo(() => {
    return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  }, [filteredData, currentPage, pageSize])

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

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(activeFilters.activeTab === 'non-members' ? t.union.common.add : t.union.common.actions),
        key: 'actions',
        width: 80,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (_: any, record: EnrollmentMember) => {
          const isResigned = !!record.isRetired
          if (activeFilters.activeTab === 'non-members') {
            return (
              <Tooltip title={t.enrollment.buttons.enroll} mouseEnterDelay={0.2} arrow={false}>
                <Button
                  type="text"
                  size="small"
                  icon={<UserPlus size={14} strokeWidth={2} />}
                  style={{ color: '#2563eb' }}
                  className="hover:!text-[#1d4ed8] hover:bg-blue-50 h-7 w-7 flex items-center justify-center rounded-md transition-colors mx-auto"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedMember(record)
                    setShowEnrollDialog(true)
                  }}
                />
              </Tooltip>
            )
          }
          return (
            <div className="flex items-center justify-center gap-1">
              <Tooltip title={t.enrollment.buttons.edit} mouseEnterDelay={0.2} arrow={false}>
                <Button
                  type="text"
                  size="small"
                  icon={<Edit3 size={14} strokeWidth={2} />}
                  style={{ color: isResigned ? '#d1d5db' : '#2563eb' }}
                  className={`h-7 w-7 flex items-center justify-center rounded-md transition-colors ${isResigned ? '' : 'hover:!text-[#1d4ed8] hover:bg-blue-50'}`}
                  disabled={isResigned}
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedMember(record)
                    setShowEditDialog(true)
                  }}
                />
              </Tooltip>
              <Popconfirm
                title={t.enrollment.dialog.deleteConfirmTitle}
                description={t.enrollment.dialog.deleteMemberConfirm.replace('{name}', record.personName)}
                onConfirm={async (e) => {
                  e?.stopPropagation()
                  setIsDeleting(true)
                  try {
                    await deleteUnionMemberApi(record.personSerialKey || record.personId)
                    message.success(t.enrollment.messages.deleteSuccess.replace('{success}', '1'))
                    handleReload()
                  } catch (err) {
                    message.error(t.enrollment.messages.deleteFailed)
                  } finally {
                    setIsDeleting(false)
                  }
                }}
                onCancel={(e) => e?.stopPropagation()}
                okText={t.enrollment.buttons.delete}
                cancelText={t.enrollment.buttons.cancel}
                okButtonProps={{ danger: true, loading: isDeleting }}
              >
                <Tooltip title={t.enrollment.buttons.delete} mouseEnterDelay={0.2} arrow={false}>
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<Trash2 size={14} strokeWidth={2} />}
                    style={{ color: isResigned ? '#d1d5db' : '#dc2626' }}
                    className={`h-7 w-7 flex items-center justify-center rounded-md transition-colors ${isResigned ? '' : 'hover:!text-[#991b1b] hover:bg-red-50'}`}
                    disabled={isResigned}
                    onClick={(e) => e.stopPropagation()}
                  />
                </Tooltip>
              </Popconfirm>
            </div>
          )
        }
      },
      {
        title: renderHeader(t.enrollment.columns.personId), dataIndex: 'personId', key: 'personId', width: 100, fixed: 'left' as const,
        sorter: (a: EnrollmentMember, b: EnrollmentMember) => a.personId.localeCompare(b.personId),
        ...renderSearchFilter('Tìm mã NV...')
      },
      {
        title: renderHeader(t.enrollment.columns.fullName), dataIndex: 'personName', key: 'personName', width: 200, fixed: 'left' as const,
        sorter: (a: EnrollmentMember, b: EnrollmentMember) => a.personName.localeCompare(b.personName),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.enrollment.columns.department), dataIndex: 'departmentCurrent', key: 'departmentCurrent', width: 150,
        ...renderSearchFilter('Tìm bộ phận...')
      },
      { title: renderHeader(t.union.member.columns.decidedNumber), dataIndex: 'decidedNumber', key: 'decidedNumber', width: 120 },
      {
        title: renderHeader(t.enrollment.columns.birthday),
        dataIndex: 'birthday',
        key: 'birthday',
        width: 110,
        align: 'center' as const,
        render: (v: any) => formatDate(v),
        ...renderDateFilter()
      },
      {
        title: renderHeader(t.enrollment.columns.male), dataIndex: 'male', key: 'male', width: 70, align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-gray-700">✕</span> : ''
        }
      },
      {
        title: renderHeader(t.enrollment.columns.female), dataIndex: 'female', key: 'female', width: 70, align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-gray-700">✕</span> : ''
        }
      },
      {
        title: renderHeader(t.enrollment.columns.cccd), dataIndex: 'cccd', key: 'cccd', width: 140,
        ...renderSearchFilter('Tìm CCCD...')
      },
      {
        title: renderHeader(t.enrollment.columns.cmnd), dataIndex: 'id', key: 'id', width: 140,
        ...renderSearchFilter('Tìm CMND...')
      },
      { title: renderHeader(t.enrollment.columns.bankAccount), dataIndex: 'bankNumber', key: 'bankNumber', width: 140 },
      { title: renderHeader(t.enrollment.columns.mobile), dataIndex: 'mobilephoneNumber', key: 'mobilephoneNumber', width: 120 },
      { title: renderHeader(t.union.member.columns.nationName), dataIndex: 'nationName', key: 'nationName', width: 100 },
      { title: renderHeader(t.enrollment.columns.religion), dataIndex: 'religionName', key: 'religionName', width: 120 },
      { title: renderHeader(t.enrollment.columns.education), dataIndex: 'education', key: 'education', width: 130 },
      { title: renderHeader(t.enrollment.columns.major), dataIndex: 'qualificationName', key: 'qualificationName', width: 150 },
      { title: renderHeader(t.enrollment.columns.politics), dataIndex: 'politicalLevel', key: 'politicalLevel', width: 140 },
      {
        title: renderHeader(t.enrollment.columns.permanentAddress), dataIndex: 'homeAddress', key: 'homeAddress', width: 250,
        ...renderSearchFilter('Tìm địa chỉ...')
      },
      {
        title: renderHeader(t.union.member.columns.dateComeIn),
        dataIndex: 'dateComeIn',
        key: 'dateComeIn',
        width: 120,
        align: 'center' as const,
        render: (v: any) => formatDate(v),
        ...renderDateFilter()
      },
      { title: renderHeader(t.union.member.columns.chucVuDang), dataIndex: 'partyPosition', key: 'partyPosition', width: 160 },
      { title: renderHeader(t.union.member.columns.chucVuDoan), dataIndex: 'positionUnion', key: 'positionUnion', width: 160 },
      {
        title: renderHeader(t.enrollment.columns.dateJoinUnion),
        dataIndex: 'dateJoinUnion',
        key: 'dateJoinUnion',
        width: 130,
        align: 'center' as const,
        render: (v: any) => <span className="text-emerald-600 font-medium">{formatDate(v)}</span>,
        ...renderDateFilter()
      },
      {
        title: renderHeader(t.union.member.columns.thoiViec), dataIndex: 'isRetired', key: 'isRetired', width: 90, align: 'center' as const,
        render: (v: any) => v ? <span className="font-bold text-blue-600">✕</span> : ''
      },
      {
        title: renderHeader(activeFilters.activeTab === 'non-members' ? "Lý do chưa kết nạp\n未入会原因" : "Ghi chú\n备注"),
        dataIndex: activeFilters.activeTab === 'non-members' ? 'notJoinedReason' : 'remark',
        key: 'remark',
        width: 220,
        ...renderSearchFilter('Tìm ghi chú...'),
        render: (v: any, record: EnrollmentMember) => <span className="text-gray-600 italic">{record.remark || record.notJoinedReason}</span>
      }
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [activeFilters.activeTab, t, isDeleting, message, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns as any)
  const tableColumns = visibleColumns.map(col => col)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      message.warning(t.enrollment.messages.noData)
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

      const cols = [
        { field: 'stt', headerName: 'STT', width: 50 },
        ...tableColumns.filter(c => c.key !== 'actions').map(c => {
          const field = String(c.dataIndex || c.key)
          return {
            field,
            headerName: getExcelText(c.title),
            width: (parseFloat(String(c.width)) || 100),
            valueFormatter: (val: any, record: EnrollmentMember) => {
              // Special formatting for boolean/status columns to match UI
              if (field === 'male' || field === 'female' || field === 'isRetired') {
                return val ? '✕' : ''
              }
              if (field === 'remark') {
                return record.remark || record.notJoinedReason || ''
              }
              if (field === 'birthday' || field === 'dateJoinUnion') {
                return val ? dayjs(val).format('DD/MM/YYYY') : ''
              }
              return val
            }
          }
        })
      ]

      await downloadExcelWithSavedConfig(
        dataWithSTT,
        cols,
        `${activeTab === 'non-members' ? 'ChuaKetNap' : 'DaKetNap'}_${new Date().toISOString().split('T')[0]}`,
        { sheetName: activeTab === 'non-members' ? 'Non-Members' : 'Members' }
      )

      message.success(t.enrollment.messages.exportSuccess)
    } catch (error) {
      message.error(t.enrollment.messages.exportFailed)
    } finally {
      setIsExporting(false)
    }
  }

  const stats = useMemo(() => {
    const isChecked = (val: any) => {
      const s = String(val || '').trim().toUpperCase()
      return s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y'
    }
    return {
      male: filteredData.filter(item => isChecked(item.male)).length,
      female: filteredData.filter(item => isChecked(item.female)).length,
      total: filteredData.length
    }
  }, [filteredData])

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      {/* Toolbar */}
      <div className="shrink-0 px-4 py-1.5 flex items-center border-b border-gray-200 bg-white z-10">
        <div className="flex items-center gap-3">
          <Radio.Group
            size="small"
            buttonStyle="solid"
            value={activeTab}
            onChange={(e) => handleTabChange(e.target.value)}
            className="hrm-radio-group-modern"
          >
            <Radio.Button value="non-members" className="h-[30px] leading-[28px] text-[12px]">
              <div className="flex items-center gap-1.5 px-1">
                <ListTodo size={14} />
                <span>{t.enrollment.tabs.nonMembers}</span>
              </div>
            </Radio.Button>
            <Radio.Button value="joined-members" className="h-[30px] leading-[28px] text-[12px]">
              <div className="flex items-center gap-1.5 px-1">
                <CheckCircle2 size={14} />
                <span>{t.enrollment.tabs.joinedMembers}</span>
              </div>
            </Radio.Button>
          </Radio.Group>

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
            {t.enrollment.buttons.search}
          </Button>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          {selectedMembers.length > 0 && activeTab === 'non-members' && (
            <Button
              type="primary"
              icon={<UserPlus size={14} />}
              onClick={() => setShowBulkEnrollDialog(true)}
              size="small"
              className="h-[30px] px-3 text-[12px]"
              style={{ background: '#2563eb', borderColor: '#2563eb' }}
            >
              {t.enrollment.buttons.enroll} ({selectedMembers.length})
            </Button>
          )}

          {activeTab === 'non-members' && (
            <Button
              icon={<Upload size={14} />}
              onClick={() => setShowBulkImportDialog(true)}
              size="small"
              className="h-[30px] px-3 text-[12px]"
            >
              {t.enrollment.buttons.importCard}
            </Button>
          )}

          {selectedMembers.length > 0 && activeTab === 'joined-members' && (
            <>
              <Button
                icon={<Edit3 size={14} />}
                onClick={() => setShowBulkEditDialog(true)}
                size="small"
                className="h-[30px] px-3 text-[12px]"
              >
                {t.enrollment.buttons.edit} ({selectedMembers.length})
              </Button>
              <Popconfirm
                title={t.enrollment.dialog.deleteConfirmTitle}
                description={t.enrollment.messages.deleteSuccess.replace('{success}', String(selectedMembers.length)).replace('thành công', 'người được chọn?')}
                onConfirm={async () => {
                  setIsDeleting(true)
                  let successCount = 0
                  for (const member of selectedMembers) {
                    try {
                      await deleteUnionMemberApi(member.personSerialKey || member.personId)
                      successCount++
                    } catch { }
                  }
                  setIsDeleting(false)
                  if (successCount > 0) {
                    message.success(t.enrollment.messages.deleteSuccess.replace('{success}', String(successCount)))
                    handleReload()
                    setSelectedMembers([])
                  } else {
                    message.error(t.enrollment.messages.deleteFailed)
                  }
                }}
                okText={t.enrollment.buttons.delete}
                cancelText={t.enrollment.buttons.cancel}
                okButtonProps={{ danger: true, loading: isDeleting }}
              >
                <Button
                  danger
                  icon={<Trash2 size={14} />}
                  size="small"
                  loading={isDeleting}
                  className="h-[30px] px-3 text-[12px]"
                >
                  {t.enrollment.buttons.delete} ({selectedMembers.length})
                </Button>
              </Popconfirm>
            </>
          )}

          <Button
            size="small"
            icon={<Download size={14} />}
            className="h-[30px] px-3 text-[12px]"
            onClick={handleExportExcel}
            disabled={filteredData.length === 0 || isExporting}
          >
            {t.enrollment.buttons.export}
          </Button>
        </div>
      </div>

      <div ref={tableWrapperRef} className="flex-1 min-h-0 bg-white relative">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Spin tip={t.union.common.loading} size="large" />
          </div>
        ) : activeFilters.searchTrigger > 0 && (filteredData.length > 0 || Object.values(tableFilters).some(v => (v as any)?.length > 0)) ? (
          <Table
            columns={tableColumns}
            dataSource={paginatedData}
            rowKey="personId"
            loading={isExporting}
            size="small"
            pagination={false}
            scroll={{ x: totalWidth, y: Math.max(tableBodyHeight - 58, 100) }}
            style={{ ['--category-scroll-y' as string]: `${Math.max(tableBodyHeight - 58, 100)}px` }}
            sticky
            bordered
            className="category-table"
            rowClassName={(record) => `group ${record.isRetired ? 'bg-gray-50' : ''}`}
            onChange={(_pagination, filters) => setTableFilters(filters as any)}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={t.union.common.noData}
                />
              )
            }}
            rowSelection={{
              type: 'checkbox',
              selectedRowKeys: selectedMembers.map(m => m.personId),
              onChange: (_, selectedRows) => setSelectedMembers(selectedRows),
              getCheckboxProps: (record) => ({
                disabled: !!record.isRetired
              }),
              columnWidth: 40,
              fixed: true
            }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_DEFAULT}
              description={
                <span className="text-gray-400 text-[13px] font-medium">
                  {activeFilters.searchTrigger > 0 ? t.union.common.noData : t.enrollment.buttons.pleaseClickSearch}
                </span>
              }
            />
          </div>
        )}
      </div>

      {/* Footer / Pagination */}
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
              <span className="text-blue-600 font-medium">{t.enrollment.stats.totalMale}: <strong className="text-blue-700">{stats.male.toLocaleString()}</strong></span>
              <span className="text-pink-600 font-medium">{t.enrollment.stats.totalFemale}: <strong className="text-pink-700">{stats.female.toLocaleString()}</strong></span>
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

      {/* Dialogs */}
      <EnrollUnionMemberDialog
        open={showEnrollDialog}
        onOpenChange={setShowEnrollDialog}
        memberData={selectedMember}
        onSuccess={() => { handleReload(); setSelectedMember(null); }}
      />
      <BulkEnrollDialog
        open={showBulkEnrollDialog}
        onOpenChange={setShowBulkEnrollDialog}
        members={selectedMembers}
        onSuccess={() => { handleReload(); setSelectedMembers([]); }}
      />
      <BulkImportDialog
        open={showBulkImportDialog}
        onOpenChange={setShowBulkImportDialog}
        onSuccess={() => { handleReload(); }}
      />
      <EditUnionMemberDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        memberData={selectedMember}
        onSuccess={() => { handleReload(); setSelectedMember(null); }}
      />
      <BulkEditDialog
        open={showBulkEditDialog}
        onOpenChange={setShowBulkEditDialog}
        members={selectedMembers}
        onSuccess={() => { handleReload(); setSelectedMembers([]); }}
      />
    </div>
  )
})

export default EnrollmentPage

