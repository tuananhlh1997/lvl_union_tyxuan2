import React, { useState, useMemo, memo, useRef, useCallback } from 'react'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type CausesAccident } from './api'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import ListFilter from '@/shared/components/ListFilter'
import { useCausesAccidents } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import AddCausesAccidentDialog from './AddCausesAccidentDialog'
import EditCausesAccidentDialog from './EditCausesAccidentDialog'
import DeleteCausesAccidentDialog from './DeleteCausesAccidentDialog'
import FactorInjuryTab from './FactorInjuryTab'
import { Download, Plus, Edit2, Trash2, Loader2 } from 'lucide-react'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50

const CausesAccidentPage = memo(function CausesAccidentPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { t } = useLanguage()
  const { data: causesAccidents = [], isLoading, refetch } = useCausesAccidents()
  const accidentList: CausesAccident[] = Array.isArray(causesAccidents) ? causesAccidents : (causesAccidents as any)?.data || []
  const { data: permissions } = useCurrentUserPermissions('DM-TNLD')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<CausesAccident | null>(null)
  const [displayedData, setDisplayedData] = useState<CausesAccident[]>([])
  const [activeTab, setActiveTab] = useState<'causes' | 'factors'>('causes')

  const [searchInputValue, setSearchInputValue] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const gridRef = useRef<any>(null)

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  React.useEffect(() => {
    if (activeTab === 'causes' && accidentList.length === 0 && !isLoading) {
      refetch()
    }
  }, [activeTab])

  const [columns] = useState<ColDef<CausesAccident>[]>(() => [
    {
      headerName: 'Thao tác',
      width: 90,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => { setSelectedItem(params.data); setShowEditModal(true); }}
            className="p-1 rounded hover:bg-yellow-100"
            title="Sửa"
          >
            <Edit2 className="w-4 h-4 text-yellow-600" />
          </button>
          <button
            onClick={() => handleDelete(params.data)}
            className="p-1 rounded hover:bg-red-100"
            title="Xóa"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      ),
    },
    { field: 'causes_Accident_ID', headerName: 'Mã nguyên nhân', width: 150, pinned: 'left', filter: ListFilter },
    { field: 'causes_Accident_Name', headerName: 'Tên nguyên nhân', width: 600, pinned: 'left', filter: ListFilter },
    { field: 'type_Job', headerName: 'Loại hình CV', width: 200, filter: ListFilter },
    { field: 'type_Accident', headerName: 'Loại TN', width: 100, filter: ListFilter },
  ])

  // Client-side filtering
  const filteredData = useMemo(() => {
    if (!activeSearchQuery.trim()) return accidentList
    const search = activeSearchQuery.toLowerCase().trim()
    return accidentList.filter(item =>
      (item.causes_Accident_ID || '').toLowerCase().includes(search) ||
      (item.causes_Accident_Name || '').toLowerCase().includes(search) ||
      (item.type_Job || '').toLowerCase().includes(search)
    )
  }, [accidentList, activeSearchQuery])

  const handleSearch = useCallback(() => {
    setActiveSearchQuery(searchInputValue)
  }, [searchInputValue])

  const handleAddSuccess = useCallback((newItem: CausesAccident) => {
    if (newItem) {
      queryClient.setQueryData(['causesAccidents'], (oldData: CausesAccident[] | undefined) => {
        if (!oldData) return [newItem]
        return [...oldData, newItem]
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ add: [newItem] })
      }
      setDisplayedData(prev => [...prev, newItem])
    }
  }, [queryClient])

  const handleEditSuccess = useCallback((updatedItem: CausesAccident) => {
    if (updatedItem) {
      queryClient.setQueryData(['causesAccidents'], (oldData: CausesAccident[] | undefined) => {
        if (!oldData) return [updatedItem]
        return oldData.map(item => item.causes_Accident_ID === updatedItem.causes_Accident_ID ? updatedItem : item)
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ update: [updatedItem] })
      }
      setDisplayedData(prev => prev.map(item => item.causes_Accident_ID === updatedItem.causes_Accident_ID ? updatedItem : item))
    }
  }, [queryClient])

  const handleDeleteSuccess = useCallback((deletedId: string) => {
    queryClient.setQueryData(['causesAccidents'], (oldData: CausesAccident[] | undefined) => {
      if (!oldData) return []
      return oldData.filter(item => item.causes_Accident_ID !== deletedId)
    })

    if (gridRef.current) {
      const nodeToRemove = gridRef.current.getRowNode(deletedId)
      if (nodeToRemove) {
        gridRef.current.applyTransaction({ remove: [nodeToRemove.data] })
      }
    }
    setDisplayedData(prev => prev.filter(item => item.causes_Accident_ID !== deletedId))
  }, [queryClient])

  const exportMutation = useMutation({
    mutationFn: async () => {
      setIsExporting(true)
      try {
        const dataToExport = displayedData.length > 0 ? displayedData : filteredData
        const dataWithSTT = dataToExport.map((item, index) => ({
          ...item,
          STT: index + 1,
        }))
        const columnsData = [
          { field: 'STT', headerName: 'STT', width: 60 },
          { field: 'causes_Accident_ID', headerName: 'Mã nguyên nhân', width: 150 },
          { field: 'causes_Accident_Name', headerName: 'Tên nguyên nhân', width: 400 },
          { field: 'type_Accident', headerName: 'Loại TN', width: 100 },
          { field: 'type_Accident_Detail', headerName: 'Chi tiết loại TN', width: 150 },
          { field: 'type_Job', headerName: 'Loại hình CV', width: 200 },
        ]
        const savedConfig = useExcelConfigStore.getState().config || undefined
        const buffer = await exportToExcel(dataWithSTT, columnsData, 'Danh Mục Nguyên Nhân Tai Nạn', savedConfig)
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `NguyenNhanTaiNan_${new Date().toISOString().split('T')[0]}.xlsx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } finally {
        setIsExporting(false)
      }
    },
    onSuccess: () => {
      toast({
        title: t.causesAccident.success,
        description: t.causesAccident.exportSuccess,
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t.causesAccident.error,
        description: t.causesAccident.exportFailed,
        variant: 'destructive',
      })
    },
  })

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast({
        title: t.causesAccident.error,
        description: t.causesAccident.noData,
        variant: 'destructive',
      })
      return
    }
    exportMutation.mutate()
  }

  const handleDelete = (item: CausesAccident) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="relative mb-1 px-1">
          <div className="flex gap-4 border-b-2 border-gray-100">
            <button
              onClick={() => setActiveTab('causes')}
              className={`pb-2 px-1 text-xs font-semibold transition-all relative ${activeTab === 'causes'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Nguyên nhân tai nạn
              </span>
              {activeTab === 'causes' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('factors')}
              className={`pb-2 px-1 text-xs font-semibold transition-all relative ${activeTab === 'factors'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Yếu tố thiết bị
              </span>
              {activeTab === 'factors' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
          </div>
        </div>

        {activeTab === 'causes' ? (
          <>
            <div className="flex justify-between items-center mb-1 pb-1 px-1 gap-2">
              <div className="flex gap-1.5 items-center">
                <input
                  type="text"
                  placeholder="Tìm kiếm mã, tên nguyên nhân..."
                  value={searchInputValue}
                  onChange={(e) => setSearchInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder-gray-400 w-56"
                />
              </div>
              <div className="flex gap-1.5">
                <Button
                  onClick={() => setShowAddModal(true)}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                  disabled={!canAdd}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  {t.causesAccident.add}
                </Button>
                <Button
                  onClick={handleExportExcel}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                  disabled={filteredData.length === 0 || isExporting || !canExport}
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  {isExporting ? t.causesAccident.exporting : t.causesAccident.export}
                </Button>
              </div>
            </div>

            {isExporting && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
                  <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">{t.causesAccident.exporting}</span>
                </div>
              </div>
            )}

            {isLoading ? (
              <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative mx-1">
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>{t.causesAccident.loading}</p>
                </div>
              </div>
            ) : (
              <StandardDataTable
                key="causesAccident-table"
                rowData={filteredData}
                columnDefs={columns}
                paginationPageSize={ITEMS_PER_PAGE}
                onFilterChanged={(data) => setDisplayedData(data)}
                onGridReady={(params) => gridRef.current = params.api}
                getRowId={(params: any) => params.data.causes_Accident_ID}
              />
            )}

            <AddCausesAccidentDialog
              open={showAddModal}
              onOpenChange={setShowAddModal}
              onSuccess={handleAddSuccess}
            />
            <EditCausesAccidentDialog
              open={showEditModal}
              onOpenChange={setShowEditModal}
              onSuccess={handleEditSuccess}
              data={selectedItem}
            />
            <DeleteCausesAccidentDialog
              open={showDeleteModal}
              onOpenChange={setShowDeleteModal}
              onSuccess={handleDeleteSuccess}
              data={selectedItem}
            />
          </>
        ) : (
          <FactorInjuryTab />
        )}
      </div>
    </>
  )
})

export default CausesAccidentPage
