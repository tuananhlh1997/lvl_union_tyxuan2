import React, { useState, useMemo, useRef, useEffect, memo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Table, Button, Input, App, Tooltip, Empty, Pagination, Radio, DatePicker, Spin } from 'antd'
import {
  Search,
  Download,
  Plus,
  Edit3,
  RefreshCw,
  Users,
  HeartHandshake,
  Info,
  Coins,
  Star
} from 'lucide-react'
import { getUnionVisitApi, type UnionVisitData } from './api'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'
import { exportToExcel } from '@/shared/utils/excelExport'
import dayjs from 'dayjs'
import AddUnionVisitDialog from './AddUnionVisitDialog'
import UnionSituationTab from './UnionSituationTab'
import UnionGoldHeartFundTab from './UnionGoldHeartFundTab'
import UnionRatingTab from './UnionRatingTab'
import { useLanguage } from '@/shared/i18n/useLanguage'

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

const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '-'
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

const formatCurrency = (value: number | null | undefined): string => {
  if (!value) return '0'
  return value.toLocaleString('vi-VN')
}

interface UnionVisitTabProps {
  activeTab?: 'visit' | 'circumstance' | 'fund' | 'ballot'
  onTabChange?: (tab: 'visit' | 'circumstance' | 'fund' | 'ballot') => void
}

function UnionVisitTab({ activeTab, onTabChange }: UnionVisitTabProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const queryClient = useQueryClient()

  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([dayjs(), dayjs()])

  const [activeFilters, setActiveFilters] = useState({
    fromDate: dayjs().format('YYYY-MM-DD'),
    toDate: dayjs().format('YYYY-MM-DD'),
    searchTrigger: 0
  })

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionVisitData | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const mapApiToVisit = (item: any): UnionVisitData => ({
    personSerialKey: item.person_Serial_Key || item.personSerialKey || '',
    leaderFullName: item.leader_Full_Name || item.leaderFullName || null,
    leaderEmployeeId: item.leader_Employee_ID || item.leaderEmployeeId || null,
    leaderDepartment: item.leader_Department || item.leaderDepartment || null,
    personName: item.person_Name || item.personName || '',
    personId: item.person_ID || item.personId || '',
    departmentCurrent: item.department_Current || item.departmentCurrent || '',
    dateVisit: item.date_Visit || item.dateVisit || '',
    bankNumber: item.bank_Number || item.bankNumber || '',
    moneyMarried: item.money_Married || item.moneyMarried || 0,
    moneyPregnancy1: item.money_Pregnancy1 || item.moneyPregnancy1 || 0,
    moneyPregnancy2: item.money_Pregnancy2 || item.moneyPregnancy2 || 0,
    moneySocialInsurance: item.money_Social_Insurance || item.moneySocialInsurance || 0,
    moneyMiscarriage: item.money_Miscarriage || item.moneyMiscarriage || 0,
    moneyHospitalStay: item.money_Hospital_Stay || item.moneyHospitalStay || 0,
    moneySurgery: item.money_Surgery || item.moneySurgery || 0,
    moneyKhhgd: item.money_Khhgd || item.moneyKhhgd || 0,
    moneyFuneral: item.money_Funeral || item.moneyFuneral || 0,
    moneyDifficult: item.money_Difficult || item.moneyDifficult || 0,
    total: item.total || 0,
    signed: item.signed || '',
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
  })

  const { data: visitList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionVisit', activeFilters.fromDate, activeFilters.toDate, activeFilters.searchTrigger],
    queryFn: async () => {
      const response = await getUnionVisitApi(activeFilters.fromDate, activeFilters.toDate)
      const data = Array.isArray(response.data?.data) ? response.data.data : []
      return data.map(mapApiToVisit)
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
      fromDate: dateRange[0]?.format('YYYY-MM-DD') || '',
      toDate: dateRange[1]?.format('YYYY-MM-DD') || '',
      searchTrigger: activeFilters.searchTrigger + 1
    })
    setCurrentPage(1)
  }

  const handleReload = () => {
    handleSearch()
  }

  const handleDialogSuccess = (data?: UnionVisitData) => {
    if (data) {
      const queryKey = ['unionVisit', activeFilters.fromDate, activeFilters.toDate, activeFilters.searchTrigger]
      queryClient.setQueryData(queryKey, (oldData: UnionVisitData[] | undefined) => {
        const list = oldData ? [...oldData] : []
        const index = list.findIndex(item => item.personSerialKey === data.personSerialKey)
        if (index !== -1) {
          list[index] = { ...list[index], ...data }
        } else {
          list.unshift(data)
        }
        return list
      })

      if (editingRow && editingRow.personSerialKey === data.personSerialKey) {
        setEditingRow(null)
      }
    } else {
      handleReload()
    }
  }

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(t.union.common.actions),
        key: 'actions',
        width: 80,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (_: any, record: UnionVisitData) => (
          <Tooltip title={t.union.common.edit} mouseEnterDelay={0.2} arrow={false}>
            <Button
              type="text"
              size="small"
              icon={<Edit3 size={14} strokeWidth={2} />}
              style={{ color: THEME_COLOR }}
              className="hover:!text-blue-700 hover:bg-blue-50 h-7 w-7 flex items-center justify-center rounded-md transition-colors mx-auto"
              onClick={(e) => {
                e.stopPropagation()
                setEditingRow(record)
              }}
            />
          </Tooltip>
        )
      },
      { title: renderHeader(t.union.care.columns.personId), dataIndex: 'personId', key: 'personId', width: 100, fixed: 'left' as const, ...renderSearchFilter('Tìm số thẻ...') },
      { title: renderHeader(t.union.care.columns.personName), dataIndex: 'personName', key: 'personName', width: 180, fixed: 'left' as const, ...renderSearchFilter('Tìm tên...') },
      { title: renderHeader(t.union.care.columns.department), dataIndex: 'departmentCurrent', key: 'departmentCurrent', width: 150, ...renderSearchFilter('Tìm đơn vị...') },
      { title: renderHeader(t.union.care.columns.leaderName), dataIndex: 'leaderFullName', key: 'leaderFullName', width: 150, ...renderSearchFilter('Tìm tổ trưởng...') },
      { title: renderHeader(t.union.care.columns.leaderId), dataIndex: 'leaderEmployeeId', key: 'leaderEmployeeId', width: 120 },
      { title: renderHeader(t.union.care.columns.leaderDept), dataIndex: 'leaderDepartment', key: 'leaderDepartment', width: 150 },
      { title: renderHeader(t.union.care.columns.decisionNo), dataIndex: 'decidedNumber', key: 'decidedNumber', width: 100 },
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
      { title: renderHeader(t.union.care.columns.birthday), dataIndex: 'birthday', key: 'birthday', width: 110, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.position), dataIndex: 'positionName', key: 'positionName', width: 120 },
      { title: renderHeader(t.union.care.columns.unionPosition), dataIndex: 'positionUnion', key: 'positionUnion', width: 120 },
      { title: renderHeader(t.union.care.columns.dateComeIn), dataIndex: 'dateComeIn', key: 'dateComeIn', width: 120, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.signedDate), dataIndex: 'signedContractDate', key: 'signedContractDate', width: 120, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.dateJoinUnion), dataIndex: 'dateJoinUnion', key: 'dateJoinUnion', width: 120, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.dateVisit), dataIndex: 'dateVisit', key: 'dateVisit', width: 120, align: 'center' as const, render: (v: any) => formatDate(v) },
      { title: renderHeader(t.union.care.columns.bankNumber), dataIndex: 'bankNumber', key: 'bankNumber', width: 130 },
      { title: renderHeader(t.union.care.columns.moneyMarried), dataIndex: 'moneyMarried', key: 'moneyMarried', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneyPregnancy1), dataIndex: 'moneyPregnancy1', key: 'moneyPregnancy1', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneyPregnancy2), dataIndex: 'moneyPregnancy2', key: 'moneyPregnancy2', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneySocialIns), dataIndex: 'moneySocialInsurance', key: 'moneySocialInsurance', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneyMiscarriage), dataIndex: 'moneyMiscarriage', key: 'moneyMiscarriage', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneyHospital), dataIndex: 'moneyHospitalStay', key: 'moneyHospitalStay', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneySurgery), dataIndex: 'moneySurgery', key: 'moneySurgery', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneyKHHGD), dataIndex: 'moneyKhhgd', key: 'moneyKhhgd', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneyFuneral), dataIndex: 'moneyFuneral', key: 'moneyFuneral', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.moneyDifficult), dataIndex: 'moneyDifficult', key: 'moneyDifficult', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-600 font-semibold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.total), dataIndex: 'total', key: 'total', width: 120, align: 'right' as const, render: (v: any) => <span className="text-blue-700 font-bold">{formatCurrency(v)}</span> },
      { title: renderHeader(t.union.care.columns.signed), dataIndex: 'signed', key: 'signed', width: 80, align: 'center' as const },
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
    let result = visitList
    if (Object.keys(tableFilters).length > 0) {
      result = result.filter(item => {
        return Object.entries(tableFilters).every(([key, filterValues]) => {
          if (!filterValues || filterValues.length === 0) return true
          const itemValue = item[key as keyof UnionVisitData]
          return filterValues.some((v: any) => {
            if (typeof v === 'string') return String(itemValue).toLowerCase().includes(v.toLowerCase())
            return itemValue === v
          })
        })
      })
    }

    return result
  }, [visitList, tableFilters])

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return filteredData.slice(startIndex, startIndex + pageSize)
  }, [filteredData, currentPage, pageSize])

  const stats = useMemo(() => {
    return {
      total: filteredData.length,
      totalMoney: filteredData.reduce((sum, item) => sum + (item.total || 0), 0)
    }
  }, [filteredData])

  const handleExportExcel = async () => {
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
          headerName: typeof c.title === 'string' ? c.title : (c.title as any)?.props?.children?.[0]?.props?.children || String(c.dataIndex || c.key),
          width: parseFloat(String(c.width)) || 100
        }))
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      await exportToExcel(dataWithSTT, colsData, `ThamHoi_${activeFilters.fromDate}_${activeFilters.toDate}`, savedConfig)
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
                  const val = e.target.value as any
                  onTabChange?.(val)
                  // Clear local search state when switching tabs
                  setActiveFilters(prev => ({
                    ...prev,
                    searchTrigger: 0
                  }))
                }}
                className="hrm-radio-group-modern"
              >
                <Radio.Button value="visit" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <div className="flex items-center gap-1">
                    <HeartHandshake size={14} />
                    <span>{t.union.care.visitTab}</span>
                  </div>
                </Radio.Button>
                <Radio.Button value="circumstance" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <div className="flex items-center gap-1">
                    <Info size={14} />
                    <span>{t.union.care.situationTab}</span>
                  </div>
                </Radio.Button>
                <Radio.Button value="fund" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <div className="flex items-center gap-1">
                    <Coins size={14} />
                    <span>{t.union.care.goldHeartTab}</span>
                  </div>
                </Radio.Button>
                <Radio.Button value="ballot" className="h-[30px] leading-[28px] text-[12px] font-medium px-2">
                  <div className="flex items-center gap-1">
                    <Star size={14} />
                    <span>{t.union.care.ratingTab}</span>
                  </div>
                </Radio.Button>
              </Radio.Group>
              <div className="w-px h-4 bg-gray-300 mx-1" />
            </>
          )}

          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />

          <RangePicker
            value={dateRange}
            onChange={(val: any) => setDateRange(val || [null, null])}
            format="DD/MM/YYYY"
            size="small"
            className="w-64 h-[30px] text-[12px]"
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
            {t.union.common.search}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="primary"
            size="small"
            icon={<Plus size={14} />}
            onClick={() => setShowAddDialog(true)}
            className="h-[30px] px-3 text-[12px] font-bold bg-blue-600 border-blue-600 hover:bg-blue-700"
          >
            {t.union.common.add}
          </Button>

          <Button
            size="small"
            icon={<Download size={14} />}
            className="h-[30px] px-3 text-[12px] font-medium"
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
        ) : (activeFilters.searchTrigger > 0 && filteredData.length > 0) ? (
          <Table
            columns={tableColumns}
            dataSource={paginatedData}
            rowKey={(record, index) => record.personSerialKey || record.personId || String(index)}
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
                  {activeFilters.searchTrigger > 0 ? t.union.common.noData : (t.union.common.pleaseSelectDateRange || 'Vui lòng chọn ngày và nhấn Tìm kiếm')}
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
              <span className="text-blue-600 font-medium">Tổng số: <strong className="text-blue-700">{stats.total.toLocaleString()}</strong></span>
              <span className="text-blue-600 font-medium">Tổng tiền: <strong className="text-blue-700">{stats.totalMoney.toLocaleString('vi-VN')} đ</strong></span>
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

      <AddUnionVisitDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSuccess={handleDialogSuccess}
      />
      <AddUnionVisitDialog
        open={!!editingRow}
        onOpenChange={(open) => !open && setEditingRow(null)}
        onSuccess={handleDialogSuccess}
        editingData={editingRow}
      />
    </div>
  )
}

const UnionCareListPage = memo(function UnionCareListPage() {
  const [activeTab, setActiveTab] = useState<'visit' | 'circumstance' | 'fund' | 'ballot'>('visit')

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      <div style={{ display: activeTab === 'visit' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
        <UnionVisitTab activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      <div style={{ display: activeTab === 'circumstance' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
        <UnionSituationTab activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      <div style={{ display: activeTab === 'fund' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
        <UnionGoldHeartFundTab activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      <div style={{ display: activeTab === 'ballot' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
        <UnionRatingTab activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  )
})

export default UnionCareListPage
