import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useDepartments, useExportDepartmentExcel } from './departmentHooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { Department } from './departmentApi'
import { useColumnVisibility, useDebounce } from '@/shared/hooks'
import AddDepartmentDialog from './AddDepartmentDialog'
import EditDepartmentDialog from './EditDepartmentDialog'
import DeleteDepartmentDialog from './DeleteDepartmentDialog'
import BranchPage from './BranchPage'
import PrintCardTab from './PrintCardTab'
import { Loader2, Download, Search, Plus } from 'lucide-react'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useQueryClient } from '@tanstack/react-query'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { translations } from '@/shared/i18n/translations'

const ITEMS_PER_PAGE = 50

function DepartmentPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { language } = useLanguage()
  const t = translations[language].department
  const { data: departmentsData, isLoading } = useDepartments()
  const departments = useMemo(() => departmentsData || [], [departmentsData])
  const exportMutation = useExportDepartmentExcel()
  const { data: permissions } = useCurrentUserPermissions('NS-CNNX')
  const [searchText, setSearchText] = useSessionStorage('department_searchText', '')
  const [filteredData, setFilteredData] = useState<Department[]>([])
  const [displayedData, setDisplayedData] = useState<Department[]>([])
  const [isExporting, setIsExporting] = useState(false)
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
  const gridApiRef = useRef<any>(null)

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ['department_ID', 'department_Name', 'factory', 'factory_Name', 'branch_Name', 'zones', 'hide', 'department_Quit_Job', 'is_Direct', 'is_Indirect', 'floor', 'lean']
  })

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  /* const debouncedSearch = useDebounce(searchText, 300) */
  const [appliedSearch, setAppliedSearch] = useState(searchText)

  // Sync appliedSearch with session storage on mount
  useEffect(() => {
    setAppliedSearch(searchText)
  }, [])

  useEffect(() => {
    const filtered = departments.filter(item => {
      const search = appliedSearch.toLowerCase()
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
  }, [appliedSearch, departments, filterHide, filterQuitJob, filterDirect, filterIndirect])

  const handleAddSuccess = useCallback((newItem: Department) => {
    queryClient.setQueryData<Department[]>(['departments'], (old) => {
      return old ? [...old, newItem] : [newItem]
    })
  }, [queryClient])

  const handleEditSuccess = useCallback((updatedItem: Department) => {
    queryClient.setQueryData<Department[]>(['departments'], (old) => {
      if (!old) return [updatedItem]
      return old.map(item => item.department_ID === updatedItem.department_ID ? updatedItem : item)
    })
  }, [queryClient])

  const handleDeleteSuccess = useCallback((deletedId: string) => {
    queryClient.setQueryData<Department[]>(['departments'], (old) => {
      if (!old) return []
      return old.filter(item => item.department_ID !== deletedId)
    })
  }, [queryClient])

  const handleExportExcel = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : filteredData
    if (dataToExport.length === 0) {
      toast({
        title: 'Lỗi',
        description: 'Không có dữ liệu để xuất',
        variant: 'destructive',
      })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))
      const columnsData = [
        { field: 'stt', headerName: t.stt, width: 60 },
        { field: 'department_ID', headerName: t.departmentID, width: 120 },
        { field: 'department_Name', headerName: t.departmentName, width: 200 },
        { field: 'factory', headerName: t.factory, width: 100 },
        { field: 'factory_Name', headerName: t.factoryName, width: 150 },
        { field: 'branch_Name', headerName: t.branch, width: 150 },
        { field: 'zones', headerName: t.zone, width: 80 },
        { field: 'branch_ID', headerName: t.branchID, width: 100 },
        { field: 'hide', headerName: t.hide, width: 80 },
        { field: 'department_Quit_Job', headerName: t.quitJob, width: 100 },
        { field: 'is_Direct', headerName: t.direct, width: 100 },
        { field: 'is_Indirect', headerName: t.indirect, width: 100 },
        { field: 'floor', headerName: t.floor, width: 80 },
        { field: 'lean', headerName: t.lean, width: 100 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, t.title, savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `DanhSachDonVi_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast({ title: t.messages.exportSuccess, description: t.messages.exportSuccess, variant: 'success' })
    } catch (err) {
      toast({ title: t.messages.error, description: t.messages.exportFailed, variant: 'destructive' })
    } finally {
      setIsExporting(false)
    }
  }

  const handleDelete = (item: Department) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">{t.actions}</span>
    </div>
  )

  const columns: ColDef[] = useMemo(() => [
    {
      headerName: 'STT',
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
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
    { field: 'department_ID', headerName: t.departmentID, width: 120, filter: true, pinned: 'left' },
    { field: 'department_Name', headerName: t.departmentName, width: 200, filter: true },
    { field: 'factory', headerName: t.factory, width: 100, filter: true },
    { field: 'factory_Name', headerName: t.factoryName, width: 150, filter: true },
    { field: 'branch_Name', headerName: t.branch, width: 150, filter: true },
    { field: 'zones', headerName: t.zone, width: 80, filter: true },
    { field: 'branch_ID', headerName: t.branchID, width: 100, filter: true },
    {
      field: 'hide',
      headerName: t.hide,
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
            <span className="text-xs font-bold">{t.hide}</span>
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
              title={isChecked === null ? t.branchManagement.search : isChecked === true ? t.hide : t.hide}
            />
          </div>
        )
      }
    },
    {
      field: 'department_Quit_Job',
      headerName: t.quitJob,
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
            <span className="text-xs font-bold">{t.quitJob}</span>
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
              title={isChecked === null ? t.branchManagement.search : isChecked === true ? t.quitJob : t.quitJob}
            />
          </div>
        )
      }
    },
    {
      field: 'is_Direct',
      headerName: t.direct,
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
            <span className="text-xs font-bold">{t.direct}</span>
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
              title={isChecked === null ? t.branchManagement.search : isChecked === true ? t.direct : t.direct}
            />
          </div>
        )
      }
    },
    {
      field: 'is_Indirect',
      headerName: t.indirect,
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
            <span className="text-xs font-bold">{t.indirect}</span>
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
              title={isChecked === null ? t.branchManagement.search : isChecked === true ? t.indirect : t.indirect}
            />
          </div>
        )
      }
    },
    { field: 'floor', headerName: t.floor, width: 80, filter: true },
    { field: 'lean', headerName: t.lean, width: 100, filter: true },
  ], [canEdit, canDelete, filterHide, filterQuitJob, filterDirect, filterIndirect, t])

  const visibleColumns = useMemo(() => {
    return columns.map(col => ({
      ...col,
      hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
    }))
  }, [columns, columnVisibility.visibleColumns])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>

      {/* Loading Overlay */}
      {(isLoading || isExporting) && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">
              {isExporting ? t.messages.exporting : t.messages.loading}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-col h-full bg-white relative p-2">
        <div className="relative mb-2 px-0.5">
          <div className="flex gap-4 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab('department')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'department'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                {t.title}
              </span>
              {activeTab === 'department' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            {canAdd && (
              <button
                onClick={() => setActiveTab('printCard')}
                className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'printCard'
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                <span className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                  {t.printCard}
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
              <div className="flex gap-1.5 items-center relative">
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
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t.search}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setAppliedSearch(searchText)
                      }
                    }}
                    className="pl-8 pr-3 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64 h-8"
                  />
                </div>
              </div>
              <div className="flex gap-1.5">
                {canAdd && (
                  <Button
                    onClick={() => setShowBranchModal(true)}
                    size="sm"
                    className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
                  >
                    {t.manageBranch}
                  </Button>
                )}
                <Button
                  onClick={() => setShowAddModal(true)}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                  disabled={!canAdd}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  {t.add}
                </Button>
                <Button
                  onClick={handleExportExcel}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                  disabled={filteredData.length === 0 || isExporting || !canExport}
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  {isExporting ? t.messages.exporting : t.export}
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>{t.messages.loading}</p>
                </div>
              </div>
            ) : (
              <StandardDataTable
                rowData={filteredData}
                columnDefs={visibleColumns}
                paginationPageSize={ITEMS_PER_PAGE}
                onFilterChanged={(data) => setDisplayedData(data)}
                onGridReady={(params) => {
                  gridApiRef.current = params.api
                }}
              />
            )}

            <AddDepartmentDialog
              open={showAddModal}
              onOpenChange={setShowAddModal}
              onSuccess={handleAddSuccess}
            />
            <EditDepartmentDialog
              open={showEditModal}
              onOpenChange={setShowEditModal}
              onSuccess={handleEditSuccess}
              data={selectedItem}
            />
            <DeleteDepartmentDialog
              open={showDeleteModal}
              onOpenChange={setShowDeleteModal}
              onSuccess={handleDeleteSuccess}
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
                <h2 className="text-sm font-bold">{t.branchManagement.title}</h2>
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

export default DepartmentPage
