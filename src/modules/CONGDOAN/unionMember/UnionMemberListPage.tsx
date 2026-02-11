import React, { useState, useMemo, useRef, memo, useCallback, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useColumnVisibility } from '@/shared/hooks'
import { useUnionMembers, useUnionMembersByDate } from './hooks'
import { Download, Search, Loader2 } from 'lucide-react'
import type { UnionMember } from './api'
import EditUnionMemberDialog from './EditUnionMemberDialog'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import * as fs from 'file-saver'
import ListFilter from '@/shared/components/ListFilter'
import { DatePicker } from '@/components/ui/date_picker'

const ITEMS_PER_PAGE = 50
const EMPTY_LIST: UnionMember[] = []

const MemoizedStandardDataTable = memo(StandardDataTable)

const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '-'
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

const UnionMemberListPage = memo(function UnionMemberListPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { language, t } = useLanguage()
  const [shouldFetch, setShouldFetch] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const shouldFetchAll = shouldFetch && !startDate && !endDate
  const { data: unionMembers = EMPTY_LIST, isLoading, refetch } = useUnionMembers(shouldFetchAll, 'all')
  const { data: dateFilteredMembers = EMPTY_LIST, isLoading: isDateLoading } = useUnionMembersByDate(startDate, endDate, shouldFetch)
  const memberList = Array.isArray(unionMembers) ? unionMembers : EMPTY_LIST
  const gridRef = useRef<any>(null)
  const [searchInputValue, setSearchInputValue] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('') // Chỉ cập nhật khi nhấn Enter/nút tìm kiếm
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedMember, setSelectedMember] = useState<UnionMember | null>(null)
  const [displayedData, setDisplayedData] = useState<UnionMember[]>([])
  const [isExporting, setIsExporting] = useState(false)

  // Client-side filtering: chỉ filter khi nhấn Enter/nút tìm kiếm, không gọi API
  const filteredData = useMemo(() => {
    if (!shouldFetch && !startDate && !endDate) return []
    const sourceData = startDate && endDate ? dateFilteredMembers : memberList

    // Nếu không có search query, trả về toàn bộ data
    if (!activeSearchQuery.trim()) return sourceData

    // Filter client-side dựa trên activeSearchQuery
    const search = activeSearchQuery.toLowerCase().trim()
    return sourceData.filter(item => {
      return (
        (item.person_ID || '').toLowerCase().includes(search) ||
        (item.person_Name || '').toLowerCase().includes(search) ||
        (item.cccd || '').toLowerCase().includes(search)
      )
    })
  }, [activeSearchQuery, memberList, startDate, endDate, dateFilteredMembers, shouldFetch])

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: [
      'person_Name', 'department_Current', 'department_Old_ID', 'person_ID', 'decided_Number',
      'nation_Name', 'religion_Name', 'nam', 'nu', 'birthday', 'home_Address', 'id', 'cccd',
      'iD_Day', 'provinces_Name', 'bank_Number', 'mobilephone_Number', 'position_Name', 'education',
      'qualification_Name', 'political_Level', 'appoinment_Date', 'date_Come_In', 'sign_Contract_Date_',
      'contract_Name', 'ngayVaoDoan', 'chuyenDen', 'chuyenDi', 'thoiViec', 'ngayThoiViec', 'reason',
      'theDoan', 'theDang', 'ngayVaoDang', 'noiVaoDoan', 'noiVaoDang', 'chucVuDoan', 'chucVuDang', 'remark'
    ]
  })

  const allColumns = useMemo<ColDef<UnionMember>[]>(() => {
    const baseColumns: ColDef<UnionMember>[] = [
      {
        headerName: t.union.member.columns.actions,
        width: 100,
        pinned: 'left',
        cellClass: 'ag-center-aligned',
        headerClass: 'ag-center-aligned',
        cellRenderer: (params: any) => (
          <div className="flex gap-1 justify-center items-center">
            <button
              onClick={() => {
                setSelectedMember(params.data)
                setShowEditModal(true)
              }}
              disabled={params.data.thoiViec === true || params.data.thoiViec === 1}
              className={`p-1 rounded transition-colors ${params.data.thoiViec === true || params.data.thoiViec === 1
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-yellow-600 hover:bg-yellow-100'
                }`}
              title={t.union.member.buttons.edit}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </button>
          </div>
        ),
      },
      {
        headerName: t.union.member.columns.stt,
        width: 60,
        pinned: 'left',
        cellClass: 'ag-center-aligned',
        headerClass: 'ag-center-aligned',
        cellRenderer: (params: any) => (params.node?.rowIndex ?? -1) + 1
      },
      { field: 'person_Name', headerName: t.union.member.columns.personName, width: 200, pinned: 'left', filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'department_Current', headerName: t.union.member.columns.departmentCurrent, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'department_Old_ID', headerName: t.union.member.columns.departmentOldId, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'person_ID', headerName: t.union.member.columns.personId, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'decided_Number', headerName: t.union.member.columns.decidedNumber, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'nation_Name', headerName: t.union.member.columns.nationName, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'religion_Name', headerName: t.union.member.columns.religionName, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'nam', headerName: t.union.member.columns.nam, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? '✕' : '', wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'nu', headerName: t.union.member.columns.nu, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? '✕' : '', wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'birthday', headerName: t.union.member.columns.birthday, width: 130, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'home_Address', headerName: t.union.member.columns.homeAddress, width: 250, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'id', headerName: t.union.member.columns.id, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'cccd', headerName: t.union.member.columns.cccd, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'iD_Day', headerName: t.union.member.columns.idDay, width: 130, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'provinces_Name', headerName: t.union.member.columns.provincesName, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'bank_Number', headerName: t.union.member.columns.bankNumber, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'mobilephone_Number', headerName: t.union.member.columns.mobilephoneNumber, width: 130, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'position_Name', headerName: t.union.member.columns.positionName, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'education', headerName: t.union.member.columns.education, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'qualification_Name', headerName: t.union.member.columns.qualificationName, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'political_Level', headerName: t.union.member.columns.politicalLevel, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'appoinment_Date', headerName: t.union.member.columns.appoinmentDate, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'date_Come_In', headerName: t.union.member.columns.dateComeIn, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'sign_Contract_Date_', headerName: t.union.member.columns.signContractDate, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'contract_Name', headerName: t.union.member.columns.contractName, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'ngayVaoDoan', headerName: t.union.member.columns.ngayVaoDoan, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'chuyenDen', headerName: t.union.member.columns.chuyenDen, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'chuyenDi', headerName: t.union.member.columns.chuyenDi, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'thoiViec', headerName: t.union.member.columns.thoiViec, width: 120, filter: true, valueFormatter: (params: any) => params.value ? '✕' : '', wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'ngayThoiViec', headerName: t.union.member.columns.ngayThoiViec, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'reason', headerName: t.union.member.columns.reason, width: 200, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'theDoan', headerName: t.union.member.columns.theDoan, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'theDang', headerName: t.union.member.columns.theDang, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'ngayVaoDang', headerName: t.union.member.columns.ngayVaoDang, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'noiVaoDoan', headerName: t.union.member.columns.noiVaoDoan, width: 200, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'noiVaoDang', headerName: t.union.member.columns.noiVaoDang, width: 200, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'chucVuDoan', headerName: t.union.member.columns.chucVuDoan, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'chucVuDang', headerName: t.union.member.columns.chucVuDang, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
      { field: 'remark', headerName: t.union.member.columns.remark, width: 200, filter: true, valueFormatter: (params: any) => params.value || '-', wrapHeaderText: true, autoHeaderHeight: true },
    ]
    return baseColumns
  }, [t])

  const columns = useMemo<ColDef<UnionMember>[]>(() => {
    return allColumns.map(col => ({
      ...col,
      hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
    }))
  }, [allColumns, columnVisibility.visibleColumns])

  // Filter client-side khi nhấn Enter/nút tìm kiếm, chỉ gọi API nếu chưa có dữ liệu
  const handleSearch = () => {
    // Cập nhật activeSearchQuery để trigger filter client-side
    setActiveSearchQuery(searchInputValue)

    // Chỉ gọi API nếu chưa load dữ liệu
    if (!shouldFetch) {
      setShouldFetch(true)
    }
  }

  const handleExportCsv = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : filteredData

    if (dataToExport.length === 0) {
      toast({
        title: t.union.common.error,
        description: t.union.common.noDataToExport,
        variant: 'destructive'
      })
      return
    }

    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const columnsData = [
        { field: 'stt', headerName: 'STT', width: 60 },
        ...columns
          .filter(col => col.field)
          .map(col => {
            const headerLines = col.headerName?.split('\n') || [col.field || '']
            return {
              field: col.field,
              headerName: col.headerName || col.field,
              width: col.width || 100
            }
          })
      ]

      const dataWithStt = dataToExport.map((item, index) => ({
        ...item,
        stt: index + 1
      }))

      const savedConfig = useExcelConfigStore.getState().config || {}
      const buffer = await exportToExcel(dataWithStt, columnsData, t.union.member.title, { ...savedConfig, sheetName: t.union.member.title })
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      fs.saveAs(blob, `DanhSachDoanVien_${new Date().toISOString().split('T')[0]}.xlsx`)
      toast({ title: t.union.common.success, description: t.union.common.exportSuccess, variant: 'success' })
    } catch (error) {
      toast({ title: t.union.common.error, description: t.union.common.exportFailed, variant: 'destructive' })
    } finally {
      setIsExporting(false)
    }
  }

  const handleFilterChange = useCallback((data: UnionMember[]) => {
    setDisplayedData(data)
  }, [])

  const handleGridReady = useCallback((params: any) => {
    gridRef.current = params.api
  }, [])

  return (
    <>
      <style>
        {TABLE_HEADER_STYLE}
        {`
          .ag-header-cell-text {
            white-space: pre-line !important;
            line-height: 1.2 !important;
          }
        `}
      </style>
      {isExporting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{t.union.member.buttons.exporting}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col h-full bg-white relative p-2">
        {((shouldFetch && isLoading) || (startDate && endDate && isDateLoading)) && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">{t.union.common.loading}</span>
            </div>
          </div>
        )}
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <ColumnSelector
              columns={allColumns}
              visibleColumns={columnVisibility.visibleColumns}
              onToggleColumn={columnVisibility.toggleColumn}
              showSidebar={columnVisibility.showColumnSidebar}
              sidebarRef={columnVisibility.sidebarRef}
              buttonRef={columnVisibility.buttonRef}
              onToggleSidebar={columnVisibility.setShowColumnSidebar}
            />
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                type="text"
                placeholder={t.union.member.placeholders.search}
                value={searchInputValue}
                onChange={(e) => setSearchInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-8 pr-3 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64 h-8"
              />
            </div>
            <DatePicker
              value={startDate}
              onValueChange={setStartDate}
              className="h-8 w-36"
              placeholder="Từ ngày"
            />
            <span className="text-xs text-gray-500">{t.union.member.common.to}</span>
            <DatePicker
              value={endDate}
              onValueChange={setEndDate}
              className="h-8 w-36"
              placeholder="Đến ngày"
            />
            <Button
              onClick={handleSearch}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
            >
              <Search className="h-3.5 w-3.5 mr-1" />
              {t.union.member.buttons.search}
            </Button>

          </div>
          <div className="flex gap-1.5">
            <Button
              onClick={handleExportCsv}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={filteredData.length === 0 || isExporting}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.union.member.buttons.exporting : t.union.member.buttons.export}
            </Button>
          </div>
        </div>

        {(shouldFetch && isLoading) || (startDate && endDate && isDateLoading) ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.union.common.loading}</p>
            </div>
          </div>
        ) : (
          <>
            <MemoizedStandardDataTable
              key="unionMember-table"
              rowData={filteredData}
              columnDefs={columns}
              paginationPageSize={ITEMS_PER_PAGE}
              onFilterChanged={handleFilterChange}
              onGridReady={handleGridReady}
            />
            <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
                <span className="text-xs font-bold text-gray-700">{t.union.member.stats.totalMale}</span>
                <span className="text-sm font-bold text-blue-600">{displayedData.length > 0 ? displayedData.filter(item => item.nam).length.toLocaleString('vi-VN') : filteredData.filter(item => item.nam).length.toLocaleString('vi-VN')}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-pink-500">
                <span className="text-xs font-bold text-gray-700">{t.union.member.stats.totalFemale}</span>
                <span className="text-sm font-bold text-pink-600">{displayedData.length > 0 ? displayedData.filter(item => item.nu).length.toLocaleString('vi-VN') : filteredData.filter(item => item.nu).length.toLocaleString('vi-VN')}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-green-500">
                <span className="text-xs font-bold text-gray-700">{t.union.member.stats.total}</span>
                <span className="text-sm font-bold text-green-600">{displayedData.length > 0 ? displayedData.length.toLocaleString('vi-VN') : filteredData.length.toLocaleString('vi-VN')}</span>
              </div>
            </div>
          </>
        )}
      </div>

      <EditUnionMemberDialog
        open={showEditModal}
        onOpenChange={setShowEditModal}
        memberData={selectedMember}
        onSuccess={(updatedMember: any) => {
          if (updatedMember) {
            // Update local cache
            const queryKey = startDate && endDate
              ? ['unionMembers', 'byDate', startDate, endDate]
              : ['unionMembers', 'all']

            queryClient.setQueryData(queryKey, (oldData: any[]) => {
              if (!oldData) return [updatedMember]
              return oldData.map(item => item.person_ID === updatedMember.person_ID ? updatedMember : item)
            })

            // Update Grid Row
            if (gridRef.current) {
              gridRef.current.applyTransaction({ update: [updatedMember] })
            }

            // Update displayedData if needed
            setDisplayedData(prev => prev.map(item => item.person_ID === updatedMember.person_ID ? updatedMember : item))
          } else {
            refetch()
          }
          setSelectedMember(null)
        }}
      />
    </>
  )
})

export default UnionMemberListPage
