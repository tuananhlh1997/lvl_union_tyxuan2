import React, { useState, useEffect, useMemo } from 'react'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type DataPerson, type SearchType, type ExportExcelRequest } from './api'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Download, Plus, Search, Loader2 } from 'lucide-react'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import { useDataPersons, useExportDataPersonsExcel, useSearchDataPerson } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useColumnVisibility } from '@/shared/hooks'
import { useDepartments } from '../../department/departmentHooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getDepartmentsZoneAApi } from '../../department/departmentApi'
import AddDataPersonDialog from './AddDataPersonDialog'
import EditDataPersonDialog from './EditDataPersonDialog'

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

export default function UpdateProfilePage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: allDataPersons = [], isLoading: isLoadingAll } = useDataPersons()
  const exportMutation = useExportDataPersonsExcel()
  const searchMutation = useSearchDataPerson()
  const { data: permissions } = useCurrentUserPermissions('NS-NS-CNHSNS')
  const { data: departmentsB = [] } = useDepartments()
  const { data: departmentsA = [], refetch: refetchDepartmentsA } = useQuery({
    queryKey: ['departmentsZoneA'],
    queryFn: async () => {
      const res = await getDepartmentsZoneAApi()
      return res.data.data
    },
    enabled: false
  })
  const [searchText, setSearchText] = useSessionStorage('updateProfile_searchText', '')
  const [searchType, setSearchType] = useSessionStorage('updateProfile_searchType', 'person')
  const [selectedZone, setSelectedZone] = useSessionStorage('updateProfile_selectedZone', 'B')
  const [hasSearched, setHasSearched] = useSessionStorage('updateProfile_hasSearched', 'false')
  const [exportType, setExportType] = useState<'all' | 'quit' | 'work'>('all')
  const [exportZone, setExportZone] = useState<string>('B')
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [filteredData, setFilteredData] = useState<DataPerson[]>(() => {
    const cached = sessionStorage.getItem('updateProfile_filteredData')
    return cached ? JSON.parse(cached) : []
  })
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<DataPerson | null>(null)
  const gridApiRef = React.useRef<any>(null)

  const handleEditSuccess = React.useCallback((updatedItem: DataPerson) => {
    if (updatedItem) {
      if (gridApiRef.current) {
        // Try direct update
        const res = gridApiRef.current.applyTransaction({ update: [updatedItem] })

        // If update failed (e.g. ID mismatch or row not found), fall back to remove and add
        if (!res || res.update.length === 0) {
          // Find original item from state if possible to remove it correctly
          // Here we assume ID matches. If ID changed, we need the old ID (not available in this callback structure yet)
          // But since Person_ID is primary key and likely readonly, this is less likely.
          // However, if we want robust syncing:
          gridApiRef.current.applyTransaction({
            remove: [{ person_ID: updatedItem.person_ID }],
          })
          gridApiRef.current.applyTransaction({
            add: [updatedItem],
            addIndex: 0 // Optional: add to top or keep position? 
          })
        }
      }

      // Update local state by merging to preserve fields
      setFilteredData(prev => prev.map(item => {
        if (item.person_ID === updatedItem.person_ID) {
          return { ...item, ...updatedItem }
        }
        return item
      }))

      // Update React Query Cache
      queryClient.setQueryData(['dataPersons'], (oldData: DataPerson[] | undefined) => {
        if (!oldData) return [updatedItem]
        return oldData.map(item => item.person_ID === updatedItem.person_ID ? updatedItem : item)
      })

      // Update cache
      try {
        const currentFiltered = JSON.parse(sessionStorage.getItem('updateProfile_filteredData') || '[]')
        if (Array.isArray(currentFiltered)) {
          const newFiltered = currentFiltered.map((item: any) =>
            item.person_ID === updatedItem.person_ID ? { ...item, ...updatedItem } : item
          )
          sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(newFiltered))
        }
      } catch (e) {
        // Ignore cache errors
      }
    }
  }, [queryClient])

  useEffect(() => {
    if (allDataPersons.length > 0 && filteredData.length === 0) {
      if (hasSearched === 'true' && searchText.trim()) {
        const trimmedText = searchText.trim()
        searchMutation.mutateAsync({
          type: searchType as SearchType,
          value: trimmedText,
        }).then(result => {
          if (result && Array.isArray(result) && result.length > 0) {
            setFilteredData(result)
            sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(result))
          } else if (result) {
            setFilteredData([result])
            sessionStorage.setItem('updateProfile_filteredData', JSON.stringify([result]))
          } else {
            setFilteredData(allDataPersons)
            sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(allDataPersons))
          }
        }).catch(() => {
          setFilteredData(allDataPersons)
          sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(allDataPersons))
        })
      } else {
        setFilteredData(allDataPersons)
        sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(allDataPersons))
      }
    }
  }, [allDataPersons])

  useEffect(() => {
    if (selectedZone === 'A' && departmentsA.length === 0) {
      refetchDepartmentsA()
    }
  }, [selectedZone])

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  const searchTypeOptions = [
    { value: 'person', label: 'Mã NV' },
    { value: 'department', label: 'Đơn vị' },
    { value: 'cccd', label: 'CCCD' },
    { value: 'cmnd', label: 'CMND' },
    { value: 'identification', label: 'Định danh' },
  ]

  const zoneOptions = [
    { value: 'B', label: 'Khu B' },
    { value: 'A', label: 'Khu A' },
  ]

  const departments = selectedZone === 'A' ? departmentsA : departmentsB

  const departmentOptions = departments.map((dept, index) => ({
    value: dept.department_ID,
    label: `${dept.department_ID} - ${dept.department_Name}`,
    key: `${selectedZone}-${dept.department_ID}-${index}`
  }))

  const defaultVisibleColumns = [
    'person_ID', 'person_Name', 'dV_MA', 'nV_MATU', 'nV_GIOITINH', 'nV_NGAYSINH', 'age',
    'nV_DIACHI', 'nV_THUONGTRU', 'dT_MA', 'tG_MA',
    'nV_CMND', 'cccd', 'nV_NGAYCAP',
    'nV_DTNHARIENG', 'nV_DTDIDONG', 'nV_NGAYVAO',
    'cV_TEN', 'cvU_MA', 'nV_NGAYBONHIEM', 'nV_NGAYVAOCD',
    'nV_THOIVIEC', 'nV_NGAYKHD', 'hD_LUONGCB', 'contract_Name', 'KHU'
  ]
  const columnVisibility = useColumnVisibility({ defaultVisibleColumns })

  useEffect(() => {
    if (!searchText.trim() && allDataPersons.length > 0) {
      setFilteredData(allDataPersons)
      sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(allDataPersons))
    }
  }, [searchText, allDataPersons])

  const handleSearch = async () => {
    if (!searchText.trim()) {
      setFilteredData(allDataPersons)
      return
    }

    const trimmedText = searchText.trim()

    if (searchType === 'person' && trimmedText.length > 7) {
      toast({
        title: 'Lỗi',
        description: 'Mã nhân viên không được vượt quá 7 ký tự',
        variant: 'destructive',
      })
      return
    }

    if (searchType === 'cccd' && trimmedText.length > 12) {
      toast({
        title: 'Lỗi',
        description: 'CCCD không được vượt quá 12 số',
        variant: 'destructive',
      })
      return
    }

    if (searchType === 'identification' && trimmedText.length > 12) {
      toast({
        title: 'Lỗi',
        description: 'Định danh không được vượt quá 12 số',
        variant: 'destructive',
      })
      return
    }

    try {
      const result = await searchMutation.mutateAsync({
        type: searchType as SearchType,
        value: trimmedText,
      })
      setHasSearched('true')
      if (result && Array.isArray(result) && result.length > 0) {
        setFilteredData(result)
        sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(result))
      } else if (result) {
        setFilteredData([result])
        sessionStorage.setItem('updateProfile_filteredData', JSON.stringify([result]))
      } else {
        setFilteredData([])
        sessionStorage.setItem('updateProfile_filteredData', JSON.stringify([]))
        toast({
          title: 'Thông báo',
          description: 'Không tìm thấy nhân viên',
          variant: 'destructive',
        })
      }
    } catch (err) {
      toast({
        title: 'Lỗi',
        description: 'Tìm kiếm thất bại',
        variant: 'destructive',
      })
    }
  }

  const handleReset = () => {
    setSearchText('')
    setHasSearched('false')
    setFilteredData(allDataPersons)
    sessionStorage.setItem('updateProfile_filteredData', JSON.stringify(allDataPersons))
  }
  const handleExportExcel = async () => {
    setShowExportDialog(false)
    try {
      const request: ExportExcelRequest = {
        zones: exportZone,
        type: exportType
      }
      await exportMutation.mutateAsync(request)
      toast({
        title: 'Thành công',
        description: 'Xuất Excel thành công',
        variant: 'success',
      })
    } catch (err) {
      toast({
        title: 'Lỗi',
        description: 'Xuất Excel thất bại',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = (item: DataPerson) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">Thao tác</span>
    </div>
  )

  const columns: ColDef<DataPerson>[] = useMemo(() => [
    {
      headerComponent: ColumnHeaderComponent,
      width: 130,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          {params.data?.khu !== 'A' && (
            <button
              onClick={() => { setSelectedItem(params.data); setShowPhotoModal(true); }}
              className="p-1 rounded hover:bg-blue-100"
              title="Xem ảnh"
            >
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
          )}
          <button
            onClick={() => { setSelectedItem(params.data); setShowEditModal(true); }}
            disabled={!canEdit}
            className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Sửa"
          >
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        </div>
      ),
    },
    { field: 'person_ID', headerName: 'Mã NV', width: 120, pinned: 'left', filter: true, hide: !columnVisibility.visibleColumns.has('person_ID') },
    { field: 'person_Name', headerName: 'Họ và Tên', width: 200, pinned: 'left', filter: true, hide: !columnVisibility.visibleColumns.has('person_Name') },
    { field: 'dV_MA', headerName: 'Mã ĐV', width: 120, filter: true, hide: !columnVisibility.visibleColumns.has('dV_MA') },
    { field: 'nV_MATU', headerName: 'Mã Từ', width: 130, filter: true, pinned: 'left', hide: !columnVisibility.visibleColumns.has('nV_MATU') },
    { field: 'nV_GIOITINH', headerName: 'Giới tính', width: 100, valueFormatter: (params) => params.value ? 'Nam' : 'Nữ', hide: !columnVisibility.visibleColumns.has('nV_GIOITINH') },
    { field: 'nV_NGAYSINH', headerName: 'Ngày sinh', width: 120, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('nV_NGAYSINH') },
    { field: 'age', headerName: 'Tuổi', width: 80, hide: !columnVisibility.visibleColumns.has('age') },
    { field: 'nV_NOISINH', headerName: 'Nơi sinh', width: 150, hide: !columnVisibility.visibleColumns.has('nV_NOISINH') },
    { field: 'nV_DIACHI', headerName: 'Địa chỉ', width: 250, hide: !columnVisibility.visibleColumns.has('nV_DIACHI') },
    { field: 'nV_THUONGTRU', headerName: 'Thường trú', width: 250, hide: !columnVisibility.visibleColumns.has('nV_THUONGTRU') },
    { field: 'tT_MA', headerName: 'Tỉnh thành', width: 100, hide: !columnVisibility.visibleColumns.has('tT_MA') },
    { field: 'qT_MA', headerName: 'Quốc tịch', width: 100, hide: !columnVisibility.visibleColumns.has('qT_MA') },
    { field: 'dT_MA', headerName: 'Dân tộc', width: 100, hide: !columnVisibility.visibleColumns.has('dT_MA') },
    { field: 'tG_MA', headerName: 'Tôn giáo', width: 100, hide: !columnVisibility.visibleColumns.has('tG_MA') },
    { field: 'nV_HONNHAN', headerName: 'Hôn nhân', width: 100, hide: !columnVisibility.visibleColumns.has('nV_HONNHAN') },
    { field: 'nV_SOCON', headerName: 'Số con', width: 80, hide: !columnVisibility.visibleColumns.has('nV_SOCON') },
    { field: 'nV_CMND', headerName: 'CMND', width: 130, hide: !columnVisibility.visibleColumns.has('nV_CMND') },
    { field: 'cccd', headerName: 'CCCD', width: 130, hide: !columnVisibility.visibleColumns.has('cccd') },
    { field: 'nV_NGAYCAP', headerName: 'Ngày cấp', width: 120, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('nV_NGAYCAP') },
    { field: 'nV_NOICAP', headerName: 'Nơi cấp', width: 150, hide: !columnVisibility.visibleColumns.has('nV_NOICAP') },
    { field: 'nV_DTNHARIENG', headerName: 'ĐT nhà riêng', width: 130, hide: !columnVisibility.visibleColumns.has('nV_DTNHARIENG') },
    { field: 'nV_DTDIDONG', headerName: 'ĐT di động', width: 130, hide: !columnVisibility.visibleColumns.has('nV_DTDIDONG') },
    { field: 'nV_NGAYVAO', headerName: 'Ngày vào', width: 120, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('nV_NGAYVAO') },
    { field: 'hV_MA', headerName: 'Học vấn', width: 100, hide: !columnVisibility.visibleColumns.has('hV_MA') },
    { field: 'tH_MA', headerName: 'Trình độ', width: 100, hide: !columnVisibility.visibleColumns.has('tH_MA') },
    { field: 'nN_MA', headerName: 'Ngoại ngữ', width: 100, hide: !columnVisibility.visibleColumns.has('nN_MA') },
    { field: 'cV_TEN', headerName: 'Công việc', width: 150, hide: !columnVisibility.visibleColumns.has('cV_TEN') },
    { field: 'cvU_MA', headerName: 'Chức vụ', width: 100, hide: !columnVisibility.visibleColumns.has('cvU_MA') },
    { field: 'nV_NGAYBONHIEM', headerName: 'Ngày bổ nhiệm', width: 130, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('nV_NGAYBONHIEM') },
    { field: 'cM_MA', headerName: 'Chuyên môn', width: 120, hide: !columnVisibility.visibleColumns.has('cM_MA') },
    { field: 'nV_CONGDOAN', headerName: 'Công đoàn', width: 100, valueFormatter: (params) => params.value ? 'Có' : 'Không', hide: !columnVisibility.visibleColumns.has('nV_CONGDOAN') },
    { field: 'nV_NGAYVAOCD', headerName: 'Ngày vào CĐ', width: 120, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('nV_NGAYVAOCD') },
    { field: 'nV_THOIVIEC', headerName: 'Thôi việc', width: 100, valueFormatter: (params) => params.value ? 'Có' : 'Không', hide: !columnVisibility.visibleColumns.has('nV_THOIVIEC') },
    { field: 'nV_NGAYTV', headerName: 'Ngày thôi việc', width: 130, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('nV_NGAYTV') },
    { field: 'nV_NGAYKHD', headerName: 'Ngày ký HĐ', width: 120, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('nV_NGAYKHD') },
    { field: 'hD_LUONGCB', headerName: 'Lương CB', width: 120, valueFormatter: (params) => params.value?.toLocaleString(), hide: !columnVisibility.visibleColumns.has('hD_LUONGCB') },
    { field: 'contract_Name', headerName: 'Loại HĐ', width: 150, hide: !columnVisibility.visibleColumns.has('contract_Name') },
    { field: 'tax_Code', headerName: 'Mã số thuế', width: 130, hide: !columnVisibility.visibleColumns.has('tax_Code') },
    { field: 'bank_Number', headerName: 'Số TK ngân hàng', width: 150, hide: !columnVisibility.visibleColumns.has('bank_Number') },
    { field: 'dangvien', headerName: 'Đảng viên', width: 100, valueFormatter: (params) => params.value ? 'Có' : 'Không', hide: !columnVisibility.visibleColumns.has('dangvien') },
    { field: 'ngayvaodang', headerName: 'Ngày vào đảng', width: 130, valueFormatter: (params) => formatDate(params.value), hide: !columnVisibility.visibleColumns.has('ngayvaodang') },
    { field: 'khu', headerName: 'Khu', width: 100, hide: !columnVisibility.visibleColumns.has('KHU') },
  ], [canEdit, columnVisibility.visibleColumns])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white relative p-2">
        {(searchMutation.isPending || isLoadingAll || exportMutation.isPending) && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">
                {exportMutation.isPending ? 'Đang xuất Excel...' : 'Đang xử lý...'}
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
            <div className="w-32">
              <Combobox
                options={searchTypeOptions}
                value={searchType}
                onValueChange={(value) => setSearchType(value as SearchType)}
                placeholder="Chọn loại"
                compact
                width="w-32"
                className="h-8"
              />
            </div>
            {searchType === 'department' ? (
              <>
                <div className="w-24">
                  <Combobox
                    options={zoneOptions}
                    value={selectedZone}
                    onValueChange={(v) => setSelectedZone(v as 'B' | 'A')}
                    placeholder="Chọn khu"
                    compact
                    width="w-24"
                    className="h-8"
                  />
                </div>
                <div className="w-96">
                  <Combobox
                    options={departmentOptions}
                    value={searchText}
                    onValueChange={setSearchText}
                    placeholder="Chọn đơn vị..."
                    compact
                    width="w-96"
                    className="h-8"
                  />
                </div>
              </>
            ) : (
              <input
                type="text"
                placeholder="Nhập từ khóa tìm kiếm..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="px-3 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64 h-8"
              />
            )}
            <div className="flex gap-1">
              <Button
                onClick={handleSearch}
                size="sm"
                className="!px-2 !py-1 !h-8 !min-h-8 !min-w-[85px] !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                disabled={searchMutation.isPending}
              >
                <Search className="h-3.5 w-3.5 mr-1" />
                Tìm kiếm
              </Button>
              <Button
                onClick={handleReset}
                size="sm"
                className="!px-2 !py-1 !h-8 !text-xs !bg-gray-600 hover:!bg-gray-700 !text-white"
              >
                Làm mới
              </Button>
            </div>
          </div>
          <div className="flex gap-1.5 items-center">
            <Button
              onClick={() => setShowExportDialog(true)}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={exportMutation.isPending || !canExport}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}
            </Button>
          </div>
        </div>

        <StandardDataTable
          rowData={filteredData}
          columnDefs={columns}
          paginationPageSize={ITEMS_PER_PAGE}
          enableCellTextSelection={true}
          ensureDomOrder={true}
          onGridReady={(params) => { gridApiRef.current = params.api }}
          getRowId={(params) => params.data.person_ID}
          getRowStyle={(params) => {
            if (params.data?.nV_THOIVIEC) {
              return { color: 'red' }
            }
            if (params.data?.khu === 'A') {
              return { color: 'orange', fontWeight: '500' }
            }
            return undefined
          }}
          emptyMessage="Không có dữ liệu"
        />
      </div>

      <AddDataPersonDialog
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onSuccess={() => { }}
      />

      <EditDataPersonDialog
        open={showEditModal}
        onOpenChange={setShowEditModal}
        data={selectedItem}
        onSuccess={handleEditSuccess}
      />

      {showPhotoModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowPhotoModal(false)}>
          <div className="bg-white rounded-lg p-3 w-[320px]" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-semibold">{selectedItem.person_ID} - {selectedItem.person_Name}</h3>
              <button onClick={() => setShowPhotoModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="w-full h-[400px] flex items-center justify-center bg-gray-50 rounded">
              <img
                src={`http://192.168.60.13/HRIS_PersonPhoto/${selectedItem.person_ID}.jpg`}
                alt={selectedItem.person_Name || 'Ảnh nhân viên'}
                className="max-w-full max-h-full object-contain"
                onError={(e) => {
                  const img = e.currentTarget
                  if (img.src.endsWith('.jpg')) {
                    img.src = `http://192.168.60.13/HRIS_PersonPhoto/${selectedItem.person_ID}.png`
                  } else {
                    img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="500"%3E%3Crect fill="%23ddd" width="400" height="500"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em" font-size="24"%3EKhông có ảnh%3C/svg%3E'
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {showExportDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-3 w-[320px]" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold">Xuất Excel</h3>
              <button onClick={() => setShowExportDialog(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-2">
              <div>
                <label className="block text-xs font-medium mb-1">Khu</label>
                <Combobox
                  options={[
                    { value: 'B', label: 'Khu B' },
                    { value: 'A', label: 'Khu A' },
                    { value: 'all', label: 'Tất cả' },
                  ]}
                  value={exportZone}
                  onValueChange={setExportZone}
                  placeholder="Chọn khu"
                  width="w-full"
                  compact
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Loại</label>
                <Combobox
                  options={[
                    { value: 'work', label: 'Còn làm việc' },
                    { value: 'quit', label: 'Nghỉ việc' },
                    { value: 'all', label: 'Tất cả' },
                  ]}
                  value={exportType}
                  onValueChange={(v) => setExportType(v as 'all' | 'quit' | 'work')}
                  placeholder="Chọn loại"
                  width="w-full"
                  compact
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-3">
              <Button onClick={() => setShowExportDialog(false)} variant="outline" size="sm" className="!h-7 !text-xs">
                Hủy
              </Button>
              <Button onClick={handleExportExcel} size="sm" className="!bg-green-600 hover:!bg-green-700 !h-7 !text-xs">
                Xuất
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
