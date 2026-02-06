import { useQueryClient } from '@tanstack/react-query'
import React, { useMemo, useState, useRef, useCallback, memo, startTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Download, Search, Plus, Loader2, Trash2 } from 'lucide-react'
import type { ColDef } from 'ag-grid-community'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import { useBlacklist } from './hooks'
import { useColumnVisibility } from '@/shared/hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddBlacklistDialog from './AddBlacklistDialog'
import DeleteBlacklistDialog from './DeleteBlacklistDialog'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import type { BlacklistPerson } from './api'

const ITEMS_PER_PAGE = 50

const formatDate = (dateString?: string | null) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export default function BlacklistPage() {
  const queryClient = useQueryClient()
  const gridApiRef = useRef<any>(null)

  const { data: permissions } = useCurrentUserPermissions('NS-NS-DSD')
  const [searchText, setSearchText] = useState('')
  const [shouldFetch, setShouldFetch] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedItem, setSelectedItem] = useState<BlacklistPerson | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [displayedData, setDisplayedData] = useState<any[]>([])
  const { data: blacklist = [], isLoading, refetch } = useBlacklist(shouldFetch)

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canDelete = permissions?.can_Delete ?? false

  const handleGridReady = useCallback((params: any) => {
    gridApiRef.current = params.api
  }, [])

  const handleDelete = useCallback((item: BlacklistPerson) => {
    setSelectedItem(item)
    setShowDeleteDialog(true)
  }, [])

  // Optimistic update: xóa khỏi cache và grid ngay lập tức
  const handleDeleteSuccess = useCallback((deletedItem: BlacklistPerson) => {
    if (deletedItem) {
      // 1. Update Cache
      queryClient.setQueryData(['blacklist'], (oldData: BlacklistPerson[] | undefined) => {
        if (!oldData) return []
        return oldData.filter(item => item.nV_MA !== deletedItem.nV_MA)
      })

      // 2. Update Grid
      if (gridApiRef.current) {
        gridApiRef.current.applyTransaction({ remove: [deletedItem] })
      }

      // 3. Reset selected item
      setSelectedItem(null)
    }
  }, [queryClient])

  // Optimistic update: thêm vào cache và grid ngay lập tức
  const handleAddSuccess = useCallback((newItem: BlacklistPerson) => {
    if (newItem) {
      // 1. Update Cache
      queryClient.setQueryData(['blacklist'], (oldData: BlacklistPerson[] | undefined) => {
        if (!oldData) return [newItem]
        return [newItem, ...oldData]
      })

      // 2. Update Grid
      if (gridApiRef.current) {
        gridApiRef.current.applyTransaction({ add: [newItem], addIndex: 0 })
      }
    }
  }, [queryClient])

  const handleSearch = () => {
    // Reset tìm kiếm để hiện tất cả dữ liệu
    setSearchText('')
    setAppliedSearch('')

    if (shouldFetch) {
      // Đã fetch rồi thì refetch lại
      refetch()
    } else {
      // Chưa fetch thì enable fetch
      setShouldFetch(true)
    }
  }

  // State cho search đã apply (chỉ thay đổi khi Enter hoặc click button)
  const [appliedSearch, setAppliedSearch] = useState('')

  // Debounce search input để giảm re-renders
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleSearchInputChange = useCallback((value: string) => {
    setSearchText(value)

    // Clear existing timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }

    // Only auto-apply if user stops typing for 300ms
    debounceTimeoutRef.current = setTimeout(() => {
      setAppliedSearch(value.trim())
    }, 300)
  }, [])

  // Hàm apply search (gọi khi Enter hoặc click button)
  const handleApplySearch = useCallback(() => {
    // Clear debounce timeout if manually triggered
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }
    setAppliedSearch(searchText.trim())
  }, [searchText])

  const filteredData = useMemo(() => {
    if (!appliedSearch) return blacklist
    const search = appliedSearch.toLowerCase()
    return blacklist.filter((item) =>
      item.nV_MA?.toLowerCase().includes(search) ||
      item.nV_TEN?.toLowerCase().includes(search) ||
      item.cccd?.toLowerCase().includes(search) ||
      item.nV_CMND?.toLowerCase().includes(search)
    )
  }, [blacklist, appliedSearch])

  const handleExportExcel = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : filteredData
    if (dataToExport.length === 0) return
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({
        stt: index + 1,
        nV_MA: item.nV_MA,
        nV_TEN: item.nV_TEN,
        nV_GIOITINH: item.nV_GIOITINH ? 'Nam' : 'Nữ',
        age: item.age,
        cccd: item.cccd,
        nV_CMND: item.nV_CMND,
        nV_DTDIDONG: item.nV_DTDIDONG,
        dV_MA: item.dV_MA,
        cV_TEN: item.cV_TEN,
        nV_NGAYVAO: formatDate(item.nV_NGAYVAO),
        nV_NGAYTV: formatDate(item.nV_NGAYTV),
        reason: item.reason,
        remark: item.remark,
      }))
      const columnsData = [
        { field: 'stt', headerName: 'STT', width: 60 },
        { field: 'nV_MA', headerName: 'Mã NV', width: 120 },
        { field: 'nV_TEN', headerName: 'Họ và Tên', width: 200 },
        { field: 'nV_GIOITINH', headerName: 'Giới tính', width: 100 },
        { field: 'age', headerName: 'Tuổi', width: 80 },
        { field: 'cccd', headerName: 'CCCD', width: 130 },
        { field: 'nV_CMND', headerName: 'CMND', width: 130 },
        { field: 'nV_DTDIDONG', headerName: 'Điện thoại', width: 120 },
        { field: 'dV_MA', headerName: 'Đơn vị', width: 120 },
        { field: 'cV_TEN', headerName: 'Công việc', width: 150 },
        { field: 'nV_NGAYVAO', headerName: 'Ngày vào', width: 120 },
        { field: 'nV_NGAYTV', headerName: 'Ngày thôi việc', width: 120 },
        { field: 'reason', headerName: 'Lý do', width: 300 },
        { field: 'remark', headerName: 'Ghi chú', width: 300 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, 'Danh Sách Đen', savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `DanhSachDen_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Export failed:', err)
    } finally {
      setIsExporting(false)
    }
  }

  const defaultVisibleColumns = [
    'nV_MA', 'nV_TEN', 'nV_GIOITINH', 'age', 'cccd', 'nV_CMND',
    'nV_DTDIDONG', 'dV_MA', 'cV_TEN', 'nV_NGAYVAO', 'nV_NGAYTV',
    'reason', 'remark', 'image'
  ]

  const columnVisibility = useColumnVisibility({ defaultVisibleColumns })

  const columns: ColDef[] = useMemo(() => [
    {
      headerName: '',
      field: 'actions',
      width: 60,
      pinned: 'left',
      lockPosition: 'left',
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center h-full gap-1">
          <button
            onClick={() => handleDelete(params.data)}
            disabled={!canDelete}
            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            title="Xóa"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    },
    {
      headerName: 'STT',
      width: 70,
      pinned: 'left',
      lockPosition: 'left',
      valueGetter: (params) => (params.node?.rowIndex || 0) + 1,
      cellStyle: { textAlign: 'center' }
    },
    { field: 'nV_MA', headerName: 'Mã NV', width: 120, pinned: 'left', filter: true },
    { field: 'nV_TEN', headerName: 'Họ và Tên', width: 200, pinned: 'left', filter: true },
    {
      field: 'nV_GIOITINH',
      headerName: 'Giới tính',
      width: 100,
      filter: true,
      valueFormatter: (params) => params.value ? 'Nam' : 'Nữ'
    },
    { field: 'age', headerName: 'Tuổi', width: 80, filter: true },
    { field: 'cccd', headerName: 'CCCD', width: 130, filter: true },
    { field: 'nV_CMND', headerName: 'CMND', width: 130, filter: true },
    {
      field: 'nV_NGAYCAPCMND',
      headerName: 'Ngày cấp',
      width: 120,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'nV_NOICAPCMND', headerName: 'Nơi cấp', width: 150, filter: true },
    { field: 'nV_DTDIDONG', headerName: 'Điện thoại', width: 120, filter: true },
    { field: 'nV_DTNHARIENG', headerName: 'ĐT nhà riêng', width: 120, filter: true },
    { field: 'nV_DIACHI', headerName: 'Địa chỉ', width: 250, filter: true },
    { field: 'nV_THUONGTRU', headerName: 'Thường trú', width: 250, filter: true },
    { field: 'dV_MA', headerName: 'Đơn vị', width: 120, filter: true },
    { field: 'dV_MA_', headerName: 'Đơn vị phụ', width: 120, filter: true },
    { field: 'cV_TEN', headerName: 'Công việc', width: 150, filter: true },
    { field: 'cvU_MA', headerName: 'Chức vụ', width: 100, filter: true },
    {
      field: 'nV_NGAYVAO',
      headerName: 'Ngày vào',
      width: 120,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    {
      field: 'nV_NGAYTV',
      headerName: 'Ngày thôi việc',
      width: 120,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'ltV_MA', headerName: 'Loại thôi việc', width: 150, filter: true },
    { field: 'reason', headerName: 'Lý do', width: 300, filter: true },
    { field: 'remark', headerName: 'Ghi chú', width: 300, filter: true },
    { field: 'hV_MA', headerName: 'Học vấn', width: 100, filter: true },
    { field: 'dT_MA', headerName: 'Dân tộc', width: 100, filter: true },
    { field: 'tG_MA', headerName: 'Tôn giáo', width: 100, filter: true },
    { field: 'qT_MA', headerName: 'Quốc tịch', width: 100, filter: true },
    { field: 'nV_HONNHAN', headerName: 'Hôn nhân', width: 100, filter: true },
    { field: 'nV_SOCON', headerName: 'Số con', width: 80, filter: true },
    { field: 'hD_LUONGCB', headerName: 'Lương CB', width: 120, filter: true },
    { field: 'tax_Code', headerName: 'Mã số thuế', width: 120, filter: true },
    { field: 'bank_Number', headerName: 'Số TK ngân hàng', width: 150, filter: true },
    {
      field: 'nV_NGAYSINHTT',
      headerName: 'Ngày sinh',
      width: 120,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    {
      field: 'image',
      headerName: 'Hình ảnh',
      width: 120,
      cellRenderer: (params: any) => {
        if (!params.data?.nV_MA) return <span>-</span>
        return (
          <div className="flex items-center justify-center h-full" style={{ contain: 'layout paint' }}>
            <img
              src={`http://192.168.60.13/HRIS_PersonPhoto/${params.data.nV_MA}.jpg`}
              alt="Avatar"
              loading="lazy"
              width="64"
              height="64"
              className="w-16 h-16 object-cover rounded"
              style={{ willChange: 'auto' }}
              onError={(e) => {
                const img = e.currentTarget
                if (img.src.endsWith('.jpg')) {
                  img.src = `http://192.168.60.13/HRIS_PersonPhoto/${params.data.nV_MA}.png`
                } else {
                  img.style.display = 'none'
                }
              }}
            />
          </div>
        )
      }
    },
  ], [canDelete])

  return (
    <>
      <style>
        {TABLE_HEADER_STYLE}
        {`
          .blacklist-table .ag-row {
            height: 80px !important;
            min-height: 80px !important;
            max-height: 80px !important;
            contain: layout style paint;
          }
          .blacklist-table .ag-cell {
            line-height: 80px !important;
            will-change: auto;
          }
          .blacklist-table .ag-theme-quartz {
            --ag-row-height: 80px;
          }
          .blacklist-table button {
            will-change: auto;
          }
          .blacklist-table button:active {
            will-change: transform;
          }
        `}
      </style>



      <div className="flex flex-col h-full bg-white relative" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        {/* Loading Overlay - floating spinner without dark background */}
        {(isLoading || isExporting) && (
          <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">
                {isExporting ? 'Đang xuất Excel...' : 'Đang tải dữ liệu...'}
              </span>
            </div>
          </div>
        )}
        <div className="flex justify-between items-center mb-1 gap-2">
          <div className="flex gap-3 items-center">
            <ColumnSelector
              columns={columns}
              visibleColumns={columnVisibility.visibleColumns}
              onToggleColumn={columnVisibility.toggleColumn}
              showSidebar={columnVisibility.showColumnSidebar}
              sidebarRef={columnVisibility.sidebarRef}
              buttonRef={columnVisibility.buttonRef}
              onToggleSidebar={columnVisibility.setShowColumnSidebar}
            />
            <input
              type="text"
              value={searchText}
              onChange={(e) => handleSearchInputChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplySearch()}
              placeholder="Mã NV, Tên, CCCD, CMND..."
              className="px-3 py-1 border border-gray-300 rounded text-xs h-[27px] w-64 focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400"
            />
            <div className="flex gap-1">
              <Button
                onClick={handleSearch}
                size="sm"
                className="!px-2 !py-1 !h-8 !min-h-8 !min-w-[85px] !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                disabled={isLoading}
              >
                <Search className="h-3.5 w-3.5 mr-1" />
                {isLoading ? 'Đang tải...' : 'Tải dữ liệu'}
              </Button>
            </div>
          </div>
          <div className="flex gap-1.5 items-center">
            <Button
              onClick={() => {
                // Use startTransition to defer state update and improve INP
                startTransition(() => {
                  setShowAddDialog(true)
                })
              }}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
              disabled={!canAdd}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Thêm
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={!canExport || filteredData.length === 0 || isExporting}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
            </Button>
          </div>
        </div>

        {!shouldFetch ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Nhấn nút "Tìm kiếm" để tải dữ liệu</p>
            </div>
          </div>
        ) : (
          <div className="blacklist-table" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <StandardDataTable
              columnDefs={columns}
              rowData={filteredData}
              paginationPageSize={ITEMS_PER_PAGE}
              enableCellTextSelection={true}
              ensureDomOrder={true}
              onGridReady={handleGridReady}
              getRowId={(params) => params.data.nV_MA}
              rowHeight={80}
              onFilterChanged={(data) => setDisplayedData(data)}
            />
          </div>
        )}
      </div>

      <AddBlacklistDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSuccess={handleAddSuccess}
      />

      <DeleteBlacklistDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onSuccess={handleDeleteSuccess}
        data={selectedItem}
      />
    </>
  )
}
