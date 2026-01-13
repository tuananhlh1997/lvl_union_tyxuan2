import { useState, useMemo, useEffect, useRef } from 'react'
import { useDepartments, useExportDepartmentExcel } from './departmentHooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { Department } from './departmentApi'
import { useColumnVisibility } from '@/shared/hooks'
import AddDepartmentDialog from './AddDepartmentDialog'
import EditDepartmentDialog from './EditDepartmentDialog'
import DeleteDepartmentDialog from './DeleteDepartmentDialog'
import BranchPage from './BranchPage'
import PrintCardTab from './PrintCardTab'

const ITEMS_PER_PAGE = 50

export default function DepartmentPage() {
  const { toast } = useToast()
  const { data: departments = [], isLoading, refetch } = useDepartments()
  const exportMutation = useExportDepartmentExcel()
  const { data: permissions } = useCurrentUserPermissions('NS-CNNX')
  const [searchText, setSearchText] = useSessionStorage('department_searchText', '')
  const [filteredData, setFilteredData] = useState<Department[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<Department | null>(null)
  const [filterHide, setFilterHide] = useState<boolean | null>(null)
  const [filterQuitJob, setFilterQuitJob] = useState<boolean | null>(null)
  const [filterDirect, setFilterDirect] = useState<boolean | null>(null)
  const [filterIndirect, setFilterIndirect] = useState<boolean | null>(null)
  const [showBranchModal, setShowBranchModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'department' | 'printCard'>('department')

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ['department_ID', 'department_Name', 'factory', 'factory_Name', 'branch_Name', 'zones', 'hide', 'department_Quit_Job', 'is_Direct', 'is_Indirect', 'floor', 'lean']
  })

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  // Cleanup sessionStorage when component unmounts
  useEffect(() => {
    return () => {
      sessionStorage.removeItem('department_searchText')
      sessionStorage.removeItem('printCard_searchText')
    }
  }, [])

  useEffect(() => {
    const filtered = departments.filter(item => {
      const search = searchText.toLowerCase()
      const matchesSearch = (
        (item.department_ID || '').toLowerCase().includes(search) ||
        (item.department_Name || '').toLowerCase().includes(search) ||
        (item.factory || '').toLowerCase().includes(search) ||
        (item.factory_Name || '').toLowerCase().includes(search)
      )
      const matchesHide = filterHide === null ? true : item.hide === filterHide
      const matchesQuitJob = filterQuitJob === null ? true : item.department_Quit_Job === filterQuitJob
      const matchesDirect = filterDirect === null ? true : item.is_Direct === filterDirect
      const matchesIndirect = filterIndirect === null ? true : item.is_Indirect === filterIndirect
      return matchesSearch && matchesHide && matchesQuitJob && matchesDirect && matchesIndirect
    })
    setFilteredData(filtered)
  }, [searchText, departments, filterHide, filterQuitJob, filterDirect, filterIndirect])

  const handleRefreshData = async () => {
    await refetch()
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

  const handleDelete = (item: Department) => {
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
          <button onClick={() => { setSelectedItem(params.data); setShowEditModal(true); }} disabled={!canEdit} className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Sửa">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={() => handleDelete(params.data)} disabled={!canDelete} className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Xóa">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      ),
    },
    { field: 'department_ID', headerName: 'Mã Đơn Vị', width: 120, filter: true, pinned: 'left' },
    { field: 'department_Name', headerName: 'Tên Đơn Vị', width: 200, filter: true },
    { field: 'factory', headerName: 'Xưởng', width: 100, filter: true },
    { field: 'factory_Name', headerName: 'Tên Xưởng', width: 150, filter: true },
    { field: 'branch_Name', headerName: 'Ngành', width: 150, filter: true },
    { field: 'zones', headerName: 'Khu', width: 80, filter: true },
    { field: 'branch_ID', headerName: 'Mã CN', width: 100, filter: true },
    { 
      field: 'hide', 
      headerName: 'Ẩn', 
      width: 80, 
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center w-full h-full">
          <input 
            type="checkbox" 
            checked={params.value} 
            disabled 
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
      filter: false,
      headerComponent: () => {
        const [isChecked, setIsChecked] = useState(filterHide)
        const checkboxRef = useRef<HTMLInputElement>(null)
        useEffect(() => {
          setIsChecked(filterHide)
          if (checkboxRef.current) {
            checkboxRef.current.indeterminate = filterHide === null
          }
        }, [filterHide])
        return (
          <div className="flex items-center justify-center w-full h-full gap-1.5 px-1">
            <span className="text-xs font-bold">Ẩn</span>
            <input
              ref={checkboxRef}
              type="checkbox"
              checked={isChecked === true}
              onChange={() => {
                const nextState = isChecked === null ? true : isChecked === true ? false : null
                setFilterHide(nextState)
              }}
              className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 transition-colors hover:border-blue-500"
              style={{ accentColor: '#2563eb' }}
              onClick={(e) => e.stopPropagation()}
              title={isChecked === null ? 'Tất cả' : isChecked === true ? 'Chỉ ẩn' : 'Không ẩn'}
            />
          </div>
        )
      }
    },
    { 
      field: 'department_Quit_Job', 
      headerName: 'Nghỉ Việc', 
      width: 100, 
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center w-full h-full">
          <input 
            type="checkbox" 
            checked={params.value} 
            disabled 
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
      filter: false,
      headerComponent: () => {
        const [isChecked, setIsChecked] = useState(filterQuitJob)
        const checkboxRef = useRef<HTMLInputElement>(null)
        useEffect(() => {
          setIsChecked(filterQuitJob)
          if (checkboxRef.current) {
            checkboxRef.current.indeterminate = filterQuitJob === null
          }
        }, [filterQuitJob])
        return (
          <div className="flex items-center justify-center w-full h-full gap-1.5 px-1">
            <span className="text-xs font-bold">Nghỉ Việc</span>
            <input
              ref={checkboxRef}
              type="checkbox"
              checked={isChecked === true}
              onChange={() => {
                const nextState = isChecked === null ? true : isChecked === true ? false : null
                setFilterQuitJob(nextState)
              }}
              className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 transition-colors hover:border-blue-500"
              style={{ accentColor: '#2563eb' }}
              onClick={(e) => e.stopPropagation()}
              title={isChecked === null ? 'Tất cả' : isChecked === true ? 'Chỉ nghỉ việc' : 'Không nghỉ việc'}
            />
          </div>
        )
      }
    },
    { 
      field: 'is_Direct', 
      headerName: 'Trực Tiếp', 
      width: 100, 
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center w-full h-full">
          <input 
            type="checkbox" 
            checked={params.value} 
            disabled 
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
      filter: false,
      headerComponent: () => {
        const [isChecked, setIsChecked] = useState(filterDirect)
        const checkboxRef = useRef<HTMLInputElement>(null)
        useEffect(() => {
          setIsChecked(filterDirect)
          if (checkboxRef.current) {
            checkboxRef.current.indeterminate = filterDirect === null
          }
        }, [filterDirect])
        return (
          <div className="flex items-center justify-center w-full h-full gap-1.5 px-1">
            <span className="text-xs font-bold">Trực Tiếp</span>
            <input
              ref={checkboxRef}
              type="checkbox"
              checked={isChecked === true}
              onChange={() => {
                const nextState = isChecked === null ? true : isChecked === true ? false : null
                setFilterDirect(nextState)
              }}
              className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 transition-colors hover:border-blue-500"
              style={{ accentColor: '#2563eb' }}
              onClick={(e) => e.stopPropagation()}
              title={isChecked === null ? 'Tất cả' : isChecked === true ? 'Chỉ trực tiếp' : 'Không trực tiếp'}
            />
          </div>
        )
      }
    },
    { 
      field: 'is_Indirect', 
      headerName: 'Gián Tiếp', 
      width: 100, 
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center w-full h-full">
          <input 
            type="checkbox" 
            checked={params.value} 
            disabled 
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
      filter: false,
      headerComponent: () => {
        const [isChecked, setIsChecked] = useState(filterIndirect)
        const checkboxRef = useRef<HTMLInputElement>(null)
        useEffect(() => {
          setIsChecked(filterIndirect)
          if (checkboxRef.current) {
            checkboxRef.current.indeterminate = filterIndirect === null
          }
        }, [filterIndirect])
        return (
          <div className="flex items-center justify-center w-full h-full gap-1.5 px-1">
            <span className="text-xs font-bold">Gián Tiếp</span>
            <input
              ref={checkboxRef}
              type="checkbox"
              checked={isChecked === true}
              onChange={() => {
                const nextState = isChecked === null ? true : isChecked === true ? false : null
                setFilterIndirect(nextState)
              }}
              className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 transition-colors hover:border-blue-500"
              style={{ accentColor: '#2563eb' }}
              onClick={(e) => e.stopPropagation()}
              title={isChecked === null ? 'Tất cả' : isChecked === true ? 'Chỉ gián tiếp' : 'Không gián tiếp'}
            />
          </div>
        )
      }
    },
    { field: 'floor', headerName: 'Tầng', width: 80, filter: true },
    { field: 'lean', headerName: 'Lean', width: 100, filter: true },
  ], [canEdit, canDelete, filterHide, filterQuitJob, filterDirect, filterIndirect])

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
        <div className="relative mb-2 px-0.5">
          <div className="flex gap-4 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab('department')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${
                activeTab === 'department'
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                Đơn vị
              </span>
              {activeTab === 'department' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            {canAdd && (
              <button
                onClick={() => setActiveTab('printCard')}
                className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${
                  activeTab === 'printCard'
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                  Đơn vị in thẻ
                </span>
                {activeTab === 'printCard' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
                )}
              </button>
            )}
          </div>
        </div>

        {activeTab === 'department' ? (
          <>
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
            <input
              type="text"
              placeholder="Tìm theo mã, tên đơn vị, xưởng..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64"
            />
          </div>
          <div className="flex gap-1.5">
            {canAdd && (
              <Button
                onClick={() => setShowBranchModal(true)}
                size="sm"
                className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
              >
                Quản lý Ngành
              </Button>
            )}
            <Button
              onClick={() => setShowAddModal(true)}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
              disabled={!canAdd}
            >
              Thêm
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={filteredData.length === 0 || exportMutation.isPending || !canExport}
            >
              {exportMutation.isPending ? 'Đang xuất...' : 'Xuất'}
            </Button>
          </div>
        </div>

        {isLoading ? (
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

        <AddDepartmentDialog
          open={showAddModal}
          onOpenChange={setShowAddModal}
          onSuccess={handleRefreshData}
        />
        <EditDepartmentDialog
          open={showEditModal}
          onOpenChange={setShowEditModal}
          onSuccess={handleRefreshData}
          data={selectedItem}
        />
        <DeleteDepartmentDialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onSuccess={handleRefreshData}
          data={selectedItem}
        />
          </>
        ) : (
          <PrintCardTab />
        )}

        {showBranchModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-xl w-[70vw] h-[70vh] flex flex-col">
              <div className="flex items-center justify-between p-2 border-b">
                <h2 className="text-sm font-bold">Quản Lý Ngành</h2>
                <button
                  onClick={() => setShowBranchModal(false)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 p-2 overflow-hidden">
                <BranchPage />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
