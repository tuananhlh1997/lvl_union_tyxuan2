import { useState, useMemo, useEffect } from 'react'
import { useMedicalRegisters, useExportMedicalRegisterExcel } from './medicalRegisterHooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { MedicalRegister } from './medicalRegisterApi'
import { useColumnVisibility } from '@/shared/hooks'
import { useDepartments } from '../department/departmentHooks'
import EditMedicalRegisterDialog from './EditMedicalRegisterDialog'
import DeleteMedicalRegisterDialog from './DeleteMedicalRegisterDialog'
import MedicalPlacePage from './MedicalPlacePage'
import { Combobox } from '@/components/ui/combobox'
import { Download, Settings } from 'lucide-react'

const ITEMS_PER_PAGE = 50

export default function MedicalRegisterPage() {
  const { toast } = useToast()
  const medicalRegisterMutation = useMedicalRegisters()
  const exportMutation = useExportMedicalRegisterExcel()
  const { data: departments = [] } = useDepartments()
  const { data: permissions } = useCurrentUserPermissions('NS-DKKCB')
  const [filteredData, setFilteredData] = useState<MedicalRegister[]>([])
  const [selectedDepartment, setSelectedDepartment] = useSessionStorage('medicalRegister_selectedDepartment', '')
  const [selectedDate, setSelectedDate] = useSessionStorage('medicalRegister_selectedDate', '')
  const [searchType, setSearchType] = useState<'department' | 'date'>('department')
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<MedicalRegister | null>(null)
  const [showMedicalPlaceModal, setShowMedicalPlaceModal] = useState(false)

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ['person_ID', 'person_Name', 'department_Current', 'date_Come_In', 'staying_Address', 'medical_Place_ID', 'medical_Place_Name']
  })

  const canExport = permissions?.can_Export ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  const departmentOptions = departments.map((dept) => ({
    value: dept.department_ID,
    label: `${dept.department_ID} - ${dept.department_Name}`,
  }))

  useEffect(() => {
    if (medicalRegisterMutation.data?.data?.data) {
      setFilteredData(medicalRegisterMutation.data.data.data)
    }
  }, [medicalRegisterMutation.data])

  const handleSearch = async () => {
    if (searchType === 'department' && !selectedDepartment) {
      toast({
        title: 'Lỗi',
        description: 'Vui lòng chọn đơn vị',
        variant: 'destructive',
      })
      return
    }

    if (searchType === 'date' && !selectedDate) {
      toast({
        title: 'Lỗi',
        description: 'Vui lòng chọn ngày vào',
        variant: 'destructive',
      })
      return
    }

    try {
      await medicalRegisterMutation.mutateAsync({
        department_Current: searchType === 'department' ? selectedDepartment : undefined,
        date_Come_In: searchType === 'date' ? selectedDate : null,
      })
    } catch (err) {
      toast({
        title: 'Lỗi',
        description: 'Tìm kiếm thất bại',
        variant: 'destructive',
      })
    }
  }

  const handleRefreshData = async () => {
    if (searchType === 'department' && selectedDepartment) {
      await medicalRegisterMutation.mutateAsync({
        department_Current: selectedDepartment,
      })
    } else if (searchType === 'date' && selectedDate) {
      await medicalRegisterMutation.mutateAsync({
        date_Come_In: selectedDate,
      })
    }
  }

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      toast({
        title: 'Lỗi',
        description: 'Không có dữ liệu để xuất',
        variant: 'destructive',
      })
      return
    }

    try {
      await exportMutation.mutateAsync(filteredData)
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

  const handleEdit = (item: MedicalRegister) => {
    setSelectedItem(item)
    setShowEditModal(true)
  }

  const handleDelete = (item: MedicalRegister) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">Thao tác</span>
    </div>
  )

  const columns: ColDef[] = useMemo(() => [
    {
      headerComponent: ColumnHeaderComponent,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button onClick={() => handleEdit(params.data)} disabled={!canEdit} className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Sửa">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={() => handleDelete(params.data)} disabled={!canDelete} className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Xóa">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      ),
    },
    { field: 'person_ID', headerName: 'Mã NV', width: 100, filter: true, pinned: 'left' },
    { field: 'person_Name', headerName: 'Họ Tên', width: 180, filter: true },
    { field: 'department_Current', headerName: 'Đơn Vị', width: 120, filter: true },
    { 
      field: 'date_Come_In', 
      headerName: 'Ngày Vào', 
      width: 120, 
      filter: true,
      valueFormatter: (params) => {
        if (!params.value) return ''
        const date = new Date(params.value)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
      }
    },
    { field: 'staying_Address', headerName: 'Địa Chỉ', width: 300, filter: true },
    { field: 'medical_Place_ID', headerName: 'Mã Nơi KCB', width: 120, filter: true },
    { field: 'medical_Place_Name', headerName: 'Tên Nơi KCB', width: 200, filter: true },
  ], [canEdit, canDelete])

  const visibleColumns = useMemo(() => {
    return columns.map(col => ({
      ...col,
      hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
    }))
  }, [columns, columnVisibility.visibleColumns])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-3 items-center relative">
            <ColumnSelector
              columns={columns}
              visibleColumns={columnVisibility.visibleColumns}
              onToggleColumn={columnVisibility.toggleColumn}
              showSidebar={columnVisibility.showColumnSidebar}
              sidebarRef={columnVisibility.sidebarRef}
              buttonRef={columnVisibility.buttonRef}
              onToggleSidebar={columnVisibility.setShowColumnSidebar}
              disabled={filteredData.length === 0}
            />

            <div className="flex gap-2 items-center">
              <div className="w-40">
                <Combobox
                  options={[
                    { value: 'department', label: 'Theo đơn vị' },
                    { value: 'date', label: 'Theo ngày vào' },
                  ]}
                  value={searchType}
                  onValueChange={(value) => setSearchType(value as 'department' | 'date')}
                  placeholder="Chọn loại tìm kiếm"
                  compact
                  width="w-40"
                />
              </div>

              <div className="w-96">
                {searchType === 'department' ? (
                  <Combobox
                    options={departmentOptions}
                    value={selectedDepartment}
                    onValueChange={setSelectedDepartment}
                    placeholder="Chọn đơn vị..."
                    compact
                    width="w-96"
                  />
                ) : (
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400"
                  />
                )}
              </div>

              <Button
                onClick={handleSearch}
                size="sm"
                className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                disabled={medicalRegisterMutation.isPending}
              >
                {medicalRegisterMutation.isPending ? 'Đang tìm...' : 'Tìm kiếm'}
              </Button>
            </div>
          </div>
          <div className="flex gap-1.5">
            <Button
              onClick={() => setShowMedicalPlaceModal(true)}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
            >
              <Settings className="h-3.5 w-3.5 mr-1" />
              Quản lý nơi KCB
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={!canExport || filteredData.length === 0 || exportMutation.isPending}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}
            </Button>
          </div>
        </div>

        {medicalRegisterMutation.isPending ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Đang tải...</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            rowData={filteredData}
            columnDefs={visibleColumns}
            paginationPageSize={ITEMS_PER_PAGE}
          />
        )}

        <EditMedicalRegisterDialog
          open={showEditModal}
          onOpenChange={setShowEditModal}
          onSuccess={handleRefreshData}
          data={selectedItem}
        />
        <DeleteMedicalRegisterDialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onSuccess={handleRefreshData}
          data={selectedItem}
        />

        {showMedicalPlaceModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-xl w-[70vw] h-[70vh] flex flex-col">
              <div className="flex items-center justify-between p-2 border-b">
                <h2 className="text-sm font-bold">Quản Lý Nơi KCB</h2>
                <button
                  onClick={() => setShowMedicalPlaceModal(false)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 p-2 overflow-hidden">
                <MedicalPlacePage />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
