import React, { useState, useEffect, useRef, useMemo, memo, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Table, Button, Input, App, Tooltip, Popconfirm, Empty, Pagination, DatePicker, Radio, Spin, Modal, Image } from 'antd'
import {
  Download,
  Search,
  Edit3,
  RefreshCw,
  Users,
  CalendarDays,
  Camera
} from 'lucide-react'
import {
  TeamOutlined,
  ManOutlined,
  WomanOutlined
} from '@ant-design/icons'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useUnionMembers, useUnionMembersByDate } from './hooks'
import type { UnionMember } from './api'
import EditUnionMemberDialog from './EditUnionMemberDialog'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter, renderDateFilter } from '@/shared/utils/tableHelpers'
import dayjs from 'dayjs'

const THEME_COLOR = '#1677ff'
const PHOTO_BASE_URL = 'http://192.168.60.13/HRIS_PersonPhoto'

const { RangePicker } = DatePicker

const formatDate = (date: string | null | undefined) => {
  if (!date) return ''
  return dayjs(date).format('DD/MM/YYYY')
}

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

const UnionMemberListPage = memo(function UnionMemberListPage() {
  const queryClient = useQueryClient()
  const { t } = useLanguage()
  const { message } = App.useApp()

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null])
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const [activeFilters, setActiveFilters] = useState({
    fromDate: '',
    toDate: '',
    status: 'all',
    searchTrigger: 0
  })

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedMember, setSelectedMember] = useState<UnionMember | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [photoMember, setPhotoMember] = useState<UnionMember | null>(null)
  const [photoError, setPhotoError] = useState(false)

  const handleViewPhoto = useCallback((record: UnionMember) => {
    setPhotoMember(record)
    setPhotoError(false)
    setShowPhotoModal(true)
  }, [])

  const { data: unionMembers = [], isLoading } = useUnionMembers(
    activeFilters.searchTrigger > 0 && !activeFilters.fromDate && !activeFilters.toDate,
    'all',
    activeFilters.searchTrigger
  )
  const { data: dateFilteredMembers = [], isLoading: isDateLoading } = useUnionMembersByDate(
    activeFilters.fromDate,
    activeFilters.toDate,
    activeFilters.searchTrigger > 0 && !!activeFilters.fromDate && !!activeFilters.toDate,
    activeFilters.searchTrigger
  )

  const loading = isLoading || isDateLoading

  // Measure Table Height
  useEffect(() => {
    const el = tableWrapperRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setTableBodyHeight(el.clientHeight))
    observer.observe(el)
    setTableBodyHeight(el.clientHeight)
    return () => observer.disconnect()
  }, [])

  const sourceData = useMemo(() => {
    if (activeFilters.searchTrigger === 0) return []
    return activeFilters.fromDate && activeFilters.toDate ? dateFilteredMembers : unionMembers
  }, [activeFilters, dateFilteredMembers, unionMembers])

  const handleSearch = () => {
    setActiveFilters({
      fromDate: dateRange[0]?.format('YYYY-MM-DD') || '',
      toDate: dateRange[1]?.format('YYYY-MM-DD') || '',
      status: statusFilter,
      searchTrigger: activeFilters.searchTrigger + 1
    })
    setCurrentPage(1)
  }

  const filteredData = useMemo(() => {
    let result = sourceData

    if (activeFilters.status !== 'all') {
      result = result.filter(item => item.personStatus === activeFilters.status)
    }

    result = result.filter(e => {
      return Object.entries(tableFilters).every(([key, values]) => {
        if (!values || (values as any).length === 0) return true
        const searchValues = values as string[]

        let cellValue = String((e as any)[key] || '')

        // Special handling for dates to allow searching by formatted string
        if (['dateComeIn', 'dateJoinUnion', 'birthday', 'retiredDate', 'appointmentDate', 'signContractDate', 'dateJoinParty'].includes(key)) {
          cellValue = formatDate(cellValue)
        }

        return searchValues.some(val =>
          cellValue.toLowerCase().includes(String(val).toLowerCase())
        )
      })
    })

    return result
  }, [sourceData, activeFilters.status, tableFilters])

  const paginatedData = useMemo(() => {
    return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  }, [filteredData, currentPage, pageSize])

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(t.union.member.columns.actions),
        key: 'actions',
        width: 110,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (_: any, record: UnionMember) => (
          <div className="flex items-center justify-center gap-0.5">
            <Tooltip title={t.union.member.buttons.edit} mouseEnterDelay={0.2} arrow={false}>
              <Button
                type="text"
                size="small"
                icon={<Edit3 size={14} strokeWidth={2} />}
                style={{ color: record.isRetired ? '#d1d5db' : '#2563eb' }}
                className={`h-7 w-7 flex items-center justify-center rounded-md transition-colors ${record.isRetired ? '' : 'hover:!text-[#1d4ed8] hover:bg-blue-50'}`}
                disabled={!!record.isRetired}
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedMember(record)
                  setShowEditModal(true)
                }}
              />
            </Tooltip>
            <Tooltip title="Xem hình" mouseEnterDelay={0.2} arrow={false}>
              <Button
                type="text"
                size="small"
                icon={<Camera size={14} strokeWidth={2} />}
                className="h-7 w-7 flex items-center justify-center rounded-md transition-colors text-emerald-600 hover:!text-emerald-700 hover:bg-emerald-50"
                onClick={(e) => {
                  e.stopPropagation()
                  handleViewPhoto(record)
                }}
              />
            </Tooltip>
          </div>
        ),
      },
      {
        title: renderHeader(t.union.member.columns.status),
        dataIndex: 'personStatus',
        key: 'personStatus',
        width: 110,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (v: string) => {
          const isActive = v === '1'
          return (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
              {isActive ? t.union.member.labels.statusActive : t.union.member.labels.statusResigned}
            </span>
          )
        }
      },
      {
        title: renderHeader(t.union.member.columns.personId), dataIndex: 'personId', key: 'personId', width: 100, fixed: 'left' as const,
        sorter: (a: UnionMember, b: UnionMember) => (a.personId || '').localeCompare(b.personId || ''),
        ...renderSearchFilter('Tìm số thẻ...')
      },
      {
        title: renderHeader(t.union.member.columns.personName), dataIndex: 'personName', key: 'personName', width: 200, fixed: 'left' as const,
        sorter: (a: UnionMember, b: UnionMember) => (a.personName || '').localeCompare(b.personName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.member.columns.departmentCurrent), dataIndex: 'departmentCurrent', key: 'departmentCurrent', width: 180, ellipsis: true,
        ...renderSearchFilter('Tìm đơn vị...')
      },
      {
        title: renderHeader(t.union.member.columns.departmentOldId), dataIndex: 'departmentOldId', key: 'departmentOldId', width: 180, ellipsis: true,
        ...renderSearchFilter('Tìm đơn vị tính lương...')
      },
      { title: renderHeader(t.union.member.columns.decidedNumber), dataIndex: 'decidedNumber', key: 'decidedNumber', width: 120 },
      {
        title: renderHeader(t.union.member.columns.nationName), dataIndex: 'nationName', key: 'nationName', width: 100,
        ...renderSearchFilter('Tìm dân tộc...')
      },
      {
        title: renderHeader(t.union.member.columns.religionName), dataIndex: 'religionName', key: 'religionName', width: 100,
        ...renderSearchFilter('Tìm tôn giáo...')
      },
      {
        title: renderHeader(t.union.member.columns.nam), dataIndex: 'genderMale', key: 'genderMale', width: 70, align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-gray-700">✓</span> : ''
        }
      },
      {
        title: renderHeader(t.union.member.columns.nu), dataIndex: 'genderFemale', key: 'genderFemale', width: 70, align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-pink-600">✓</span> : ''
        }
      },
      { title: renderHeader(t.union.member.columns.birthday), dataIndex: 'birthday', key: 'birthday', width: 110, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.member.columns.homeAddress), dataIndex: 'homeAddress', key: 'homeAddress', width: 250, ellipsis: true },
      {
        title: renderHeader(t.union.member.columns.id), dataIndex: 'id', key: 'id', width: 130,
        ...renderSearchFilter('Tìm CMND...')
      },
      {
        title: renderHeader(t.union.member.columns.cccd), dataIndex: 'cccd', key: 'cccd', width: 150,
        ...renderSearchFilter('Tìm CCCD...')
      },
      { title: renderHeader(t.union.member.columns.idDay), dataIndex: 'idDay', key: 'idDay', width: 110, align: 'center' as const, render: (v: any) => formatDate(v) },
      {
        title: renderHeader(t.union.member.columns.provincesName), dataIndex: 'provincesName', key: 'provincesName', width: 220,
        ...renderSearchFilter('Tìm tỉnh...')
      },
      { title: renderHeader(t.union.member.columns.bankNumber), dataIndex: 'bankNumber', key: 'bankNumber', width: 150 },
      { title: renderHeader(t.union.member.columns.mobilephoneNumber), dataIndex: 'mobilephoneNumber', key: 'mobilephoneNumber', width: 120 },
      {
        title: renderHeader(t.union.member.columns.positionName), dataIndex: 'positionName', key: 'positionName', width: 150,
        ...renderSearchFilter('Tìm chức vụ...')
      },
      {
        title: renderHeader(t.union.member.columns.education), dataIndex: 'education', key: 'education', width: 120,
        ...renderSearchFilter('Tìm trình độ...')
      },
      {
        title: renderHeader(t.union.member.columns.qualificationName), dataIndex: 'qualificationName', key: 'qualificationName', width: 130,
        ...renderSearchFilter('Tìm chuyên môn...')
      },
      {
        title: renderHeader(t.union.member.columns.politicalLevel), dataIndex: 'politicalLevel', key: 'politicalLevel', width: 110,
        ...renderSearchFilter('Tìm chính trị...')
      },
      { title: renderHeader(t.union.member.columns.appoinmentDate), dataIndex: 'appointmentDate', key: 'appointmentDate', width: 140, align: 'center' as const, render: (v: any) => formatDate(v) },
      {
        title: renderHeader(t.union.member.columns.dateComeIn),
        dataIndex: 'dateComeIn',
        key: 'dateComeIn',
        width: 120,
        align: 'center' as const,
        render: (v: any) => formatDate(v),
        ...renderDateFilter()
      },
      { title: renderHeader(t.union.member.columns.signContractDate), dataIndex: 'signContractDate', key: 'signContractDate', width: 130, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.member.columns.contractName), dataIndex: 'contractName', key: 'contractName', width: 170, render: (v: any) => <span className="whitespace-nowrap">{v}</span> },
      {
        title: renderHeader(t.union.member.columns.ngayVaoDoan),
        dataIndex: 'dateJoinUnion',
        key: 'dateJoinUnion',
        width: 130,
        align: 'center' as const,
        render: (v: any) => <span className="text-emerald-600 font-medium">{formatDate(v)}</span>,
        ...renderDateFilter()
      },
      { title: renderHeader(t.union.member.columns.chuyenDen), dataIndex: 'moveTo', key: 'moveTo', width: 120 },
      { title: renderHeader(t.union.member.columns.chuyenDi), dataIndex: 'moveAway', key: 'moveAway', width: 120 },
      {
        title: renderHeader(t.union.member.columns.thoiViec), dataIndex: 'isRetired', key: 'isRetired', width: 110, align: 'center' as const,
        render: (v: boolean) => v ? <span className="text-red-500 font-bold">✓</span> : ''
      },
      { title: renderHeader(t.union.member.columns.ngayThoiViec), dataIndex: 'retiredDate', key: 'retiredDate', width: 130, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.member.columns.reason), dataIndex: 'reason', key: 'reason', width: 200, ellipsis: true },
      { title: renderHeader(t.union.member.columns.theDoan), dataIndex: 'unionCard', key: 'unionCard', width: 120 },
      { title: renderHeader(t.union.member.columns.theDang), dataIndex: 'partyCard', key: 'partyCard', width: 120 },
      { title: renderHeader(t.union.member.columns.ngayVaoDang), dataIndex: 'dateJoinParty', key: 'dateJoinParty', width: 130, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.member.columns.noiVaoDoan), dataIndex: 'placeJoinUnion', key: 'placeJoinUnion', width: 150, ellipsis: true },
      { title: renderHeader(t.union.member.columns.noiVaoDang), dataIndex: 'placeJoinParty', key: 'placeJoinParty', width: 150, ellipsis: true },
      {
        title: renderHeader(t.union.member.columns.chucVuDoan), dataIndex: 'positionUnion', key: 'positionUnion', width: 150,
        ...renderSearchFilter('Tìm chức vụ đoàn...')
      },
      {
        title: renderHeader(t.union.member.columns.chucVuDang), dataIndex: 'partyPosition', key: 'partyPosition', width: 130,
        ...renderSearchFilter('Tìm chức vụ đảng...')
      },
      { title: renderHeader(t.union.member.columns.remark), dataIndex: 'remark', key: 'remark', width: 200, ellipsis: true },
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [t, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns as any)
  const tableColumns = visibleColumns.map(col => col)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)



  const handleExport = async () => {
    if (filteredData.length === 0) {
      message.warning(t.union.common.noDataToExport)
      return
    }

    setIsExporting(true)
    try {
      const { downloadExcelWithSavedConfig } = await import('@/shared/utils/excelExport')
      const dataWithSTT = filteredData.map((item, idx) => ({ stt: idx + 1, ...item }))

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
        ...tableColumns.filter(c => (c as any).key !== 'actions').map(c => {
          const field = String((c as any).dataIndex || (c as any).key)
          return {
            field,
            headerName: getExcelText(c.title),
            width: (parseFloat(String(c.width)) || 100),
            valueFormatter: (val: any, record: UnionMember) => {
              // Special formatting for boolean/status/gender columns to match UI
              if (field === 'personStatus') {
                return val === '1' ? t.union.member.labels.statusActive : t.union.member.labels.statusResigned
              }
              if (field === 'genderMale' || field === 'genderFemale') {
                return String(val || '').trim() ? '✓' : ''
              }
              if (field === 'isRetired') {
                return val ? '✓' : ''
              }
              if (['birthday', 'dateJoinUnion', 'idDay', 'appointmentDate', 'dateComeIn', 'signContractDate', 'retiredDate', 'dateJoinParty'].includes(field)) {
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
        `DanhSachDoanVien_${dayjs().format('YYYYMMDD')}`,
        { sheetName: 'Union Members' }
      )

      message.success(t.union.common.exportSuccess)
    } catch (error) {
      message.error(t.union.common.exportFailed)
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
      total: filteredData.length,
      male: filteredData.filter(i => isChecked(i.genderMale)).length,
      female: filteredData.filter(i => isChecked(i.genderFemale)).length
    }
  }, [filteredData])

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      {/* Toolbar */}
      <div className="shrink-0 px-4 py-1.5 flex items-center border-b border-gray-200 bg-white z-10">
        <div className="flex items-center gap-3">
          {renderVisibilityControl({ iconOnly: true })}
          <RangePicker
            value={dateRange}
            onChange={(val: any) => setDateRange(val || [null, null])}
            format="DD/MM/YYYY"
            size="small"
            className="w-64 h-[30px] text-[12px]"
          />
          <Radio.Group
            value={statusFilter}
            onChange={e => {
              const val = e.target.value
              setStatusFilter(val)
              setCurrentPage(1)
              // Clear search filters and table data when switching status
              setActiveFilters(prev => ({
                ...prev,
                status: val,
                searchTrigger: 0
              }))
            }}
            size="small"
            className="flex-shrink-0"
          >
            <Radio.Button value="all" className="text-[11px] h-[30px] leading-[28px]">Tất cả</Radio.Button>
            <Radio.Button value="1" className="text-[11px] h-[30px] leading-[28px]">{t.union.member.labels.statusActive}</Radio.Button>
            <Radio.Button value="0" className="text-[11px] h-[30px] leading-[28px]">{t.union.member.labels.statusResigned}</Radio.Button>
          </Radio.Group>
          <Button
            type="primary"
            size="small"
            icon={<Search size={14} />}
            onClick={handleSearch}
            loading={loading}
            className="h-[30px] px-4 text-[12px] font-bold shadow-sm rounded-md"
            style={{ background: THEME_COLOR, borderColor: THEME_COLOR }}
          >
            {t.union.member.buttons.search}
          </Button>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          <Button
            size="small"
            icon={<Download size={14} />}
            className="h-[30px] px-3 text-[12px]"
            onClick={handleExport}
            disabled={filteredData.length === 0 || isExporting}
          >
            {t.union.member.buttons.export}
          </Button>
        </div>
      </div>

      {/* Table Container */}
      <div ref={tableWrapperRef} className="flex-1 min-h-0 bg-white relative">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Spin tip={t.union.common.loading} size="large" />
          </div>
        ) : activeFilters.searchTrigger > 0 && (filteredData.length > 0 || Object.values(tableFilters).some(v => (v as any)?.length > 0)) ? (
          <Table
            columns={tableColumns}
            dataSource={paginatedData}
            rowKey={(record, index) => record.personId || record.id || String(index)}
            loading={isExporting}
            size="small"
            pagination={false}
            scroll={{ x: totalWidth, y: Math.max(tableBodyHeight - 48, 100) }}
            style={{ ['--category-scroll-y' as string]: `${Math.max(tableBodyHeight - 48, 100)}px` }}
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
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_DEFAULT}
              description={
                <span className="text-gray-400 text-[13px] font-medium">
                  {activeFilters.searchTrigger > 0 ? t.union.common.noData : (t.union.common.pleaseSelectDateRange || 'Vui lòng bấm Tìm kiếm để tải dữ liệu')}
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
              <span className="text-blue-600 font-medium">{t.union.member.stats.totalMale} <strong className="text-blue-700">{stats.male.toLocaleString()}</strong></span>
              <span className="text-pink-600 font-medium">{t.union.member.stats.totalFemale} <strong className="text-pink-700">{stats.female.toLocaleString()}</strong></span>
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

      <EditUnionMemberDialog
        open={showEditModal}
        onOpenChange={setShowEditModal}
        memberData={selectedMember}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['unionMembers'] })
          message.success(t.union.member.dialog.successUpdate)
          handleSearch()
        }}
      />

      {/* Photo Modal */}
      <Modal
        open={showPhotoModal}
        onCancel={() => setShowPhotoModal(false)}
        footer={null}
        centered
        width={420}
        destroyOnClose
        title={
          <div className="flex items-center gap-2">
            <Camera size={18} className="text-emerald-600" />
            <span className="text-[14px] font-semibold">Hình nhân viên</span>
          </div>
        }
      >
        {photoMember && (
          <div className="flex flex-col items-center py-4">
            <div className="mb-4 text-center">
              <div className="text-[15px] font-bold text-gray-800">{photoMember.personName}</div>
              <div className="text-[12px] text-gray-500">Số thẻ: {photoMember.personId}</div>
              {photoMember.departmentCurrent && (
                <div className="text-[11px] text-gray-400 mt-0.5">{photoMember.departmentCurrent}</div>
              )}
            </div>
            {!photoError ? (
              <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50">
                <img
                  src={`${PHOTO_BASE_URL}/${photoMember.personId}.jpg`}
                  alt={photoMember.personName}
                  style={{ maxWidth: 350, maxHeight: 450, objectFit: 'contain' }}
                  onError={() => setPhotoError(true)}
                />
              </div>
            ) : (
              <div className="w-[250px] h-[300px] rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center gap-2">
                <Camera size={48} className="text-gray-300" />
                <span className="text-[13px] text-gray-400 font-medium">Không tìm thấy hình</span>
                <span className="text-[11px] text-gray-300">{photoMember.personId}.jpg</span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
})

export default UnionMemberListPage
