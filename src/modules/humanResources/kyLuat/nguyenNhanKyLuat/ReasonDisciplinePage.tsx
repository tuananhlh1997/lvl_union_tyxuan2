import React, { useState, useMemo, memo, useRef, useCallback } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type ReasonDiscipline } from './api'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useReasonDisciplines } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddReasonDisciplineDialog from './AddReasonDisciplineDialog'
import EditReasonDisciplineDialog from './EditReasonDisciplineDialog'
import DeleteReasonDisciplineDialog from './DeleteReasonDisciplineDialog'
import { Download, Plus, Edit2, Trash2, Loader2 } from 'lucide-react'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

const ITEMS_PER_PAGE = 50

const ReasonDisciplinePage = memo(function ReasonDisciplinePage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: reasonDisciplines = [], isLoading } = useReasonDisciplines()
  const reasonList: ReasonDiscipline[] = Array.isArray(reasonDisciplines) ? reasonDisciplines : (reasonDisciplines as any)?.data || []

  // Check both new and old IDs to ensure permissions work
  const { data: permissionsNew } = useCurrentUserPermissions('NS-KLLD-NNKL')
  const { data: permissionsOld } = useCurrentUserPermissions('NS-KL-NNKL')
  const permissions = permissionsNew || permissionsOld

  const [searchText, setSearchText] = useSessionStorage('reasonDiscipline_searchText', '')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ReasonDiscipline | null>(null)
  const [displayedData, setDisplayedData] = useState<ReasonDiscipline[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const gridRef = useRef<any>(null)
  const [searchInputValue, setSearchInputValue] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('')

  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false
  const canExport = permissions?.can_Export ?? false

  const columns = useMemo<ColDef<ReasonDiscipline>[]>(() => [
    {
      headerName: t.reasonDiscipline.actions,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => { setSelectedItem(params.data); setShowEditModal(true); }}
            disabled={!canEdit}
            className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title={t.reasonDiscipline.edit}
          >
            <Edit2 className="w-4 h-4 text-yellow-600" />
          </button>
          <button
            onClick={() => handleDelete(params.data)}
            disabled={!canDelete}
            className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title={t.reasonDiscipline.delete}
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      ),
    },
    { field: 'reason_ID', headerName: t.reasonDiscipline.reasonID, width: 150, pinned: 'left', filter: true },
    { field: 'reason_Name', headerName: t.reasonDiscipline.reasonName, width: 300, filter: true },
    { field: 'order_', headerName: t.reasonDiscipline.order, width: 100, filter: true },
    { field: 'remark', headerName: t.reasonDiscipline.remark, width: 250, filter: true, valueFormatter: (params: any) => params.value || '-' },
  ], [canEdit, canDelete, t])

  // Client-side filtering
  const filteredData = useMemo(() => {
    if (!activeSearchQuery.trim()) return reasonList
    const search = activeSearchQuery.toLowerCase().trim()
    return reasonList.filter(item =>
      (item.reason_ID || '').toLowerCase().includes(search) ||
      (item.reason_Name || '').toLowerCase().includes(search) ||
      (item.remark || '').toLowerCase().includes(search)
    )
  }, [reasonList, activeSearchQuery])

  const handleSearch = useCallback(() => {
    setActiveSearchQuery(searchInputValue)
  }, [searchInputValue])

  // Optimistic Updates
  const handleAddSuccess = useCallback((newItem: ReasonDiscipline) => {
    if (newItem) {
      queryClient.setQueryData(['reasonDisciplines'], (oldData: ReasonDiscipline[] | undefined) => {
        if (!oldData) return [newItem]
        return [...oldData, newItem]
      })
      if (gridRef.current) {
        gridRef.current.applyTransaction({ add: [newItem] })
      }
      setDisplayedData(prev => [...prev, newItem])
    }
  }, [queryClient])

  const handleEditSuccess = useCallback((updatedItem: ReasonDiscipline) => {
    if (updatedItem) {
      queryClient.setQueryData(['reasonDisciplines'], (oldData: ReasonDiscipline[] | undefined) => {
        if (!oldData) return [updatedItem]
        return oldData.map(item => item.reason_ID === updatedItem.reason_ID ? updatedItem : item)
      })
      if (gridRef.current) {
        const res = gridRef.current.applyTransaction({ update: [updatedItem] })
        if ((!res || res.update.length === 0)) {
          // Fallback: This might happen if ID changed or row not found.
          // Since reason_ID is primary key and disabled in Edit, this likely won't happen unless row data in grid is stale.
          // But redundancy is good.
          // gridRef.current.applyTransaction({ remove: [{ reason_ID: updatedItem.reason_ID }] }) // Try removing by partial? No, need full data or ID match
          // If update failed, it means row with ID not found.
        }
      }
      setDisplayedData(prev => prev.map(item => item.reason_ID === updatedItem.reason_ID ? updatedItem : item))
    }
  }, [queryClient])

  const handleDeleteSuccess = useCallback((deletedId: string) => {
    queryClient.setQueryData(['reasonDisciplines'], (oldData: ReasonDiscipline[] | undefined) => {
      if (!oldData) return []
      return oldData.filter(item => item.reason_ID !== deletedId)
    })
    if (gridRef.current) {
      const nodeToRemove = gridRef.current.getRowNode(deletedId)
      if (nodeToRemove) {
        gridRef.current.applyTransaction({ remove: [nodeToRemove.data] })
      }
    }
    setDisplayedData(prev => prev.filter(item => item.reason_ID !== deletedId))
  }, [queryClient])

  const handleGridReady = useCallback((params: any) => {
    gridRef.current = params.api
  }, [])

  const handleFilterChanged = useCallback((data: ReasonDiscipline[]) => {
    setDisplayedData(data)
  }, [])

  const handleDelete = (item: ReasonDiscipline) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  // Local Excel Export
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
          { field: 'reason_ID', headerName: t.reasonDiscipline.reasonID, width: 150 },
          { field: 'reason_Name', headerName: t.reasonDiscipline.reasonName, width: 300 },
          { field: 'order_', headerName: t.reasonDiscipline.order, width: 100 },
          { field: 'remark', headerName: t.reasonDiscipline.remark, width: 250 },
        ]
        const savedConfig = useExcelConfigStore.getState().config || undefined
        const buffer = await exportToExcel(dataWithSTT, columnsData, t.reasonDiscipline.title, savedConfig)
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `NguyenNhanKyLuat_${new Date().toISOString().split('T')[0]}.xlsx`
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
        title: t.reasonDiscipline.success,
        description: t.reasonDiscipline.exportSuccess,
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t.reasonDiscipline.error,
        description: t.reasonDiscipline.exportFailed,
        variant: 'destructive',
      })
    },
  })

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast({
        title: t.reasonDiscipline.error,
        description: t.reasonDiscipline.noData,
        variant: 'destructive',
      })
      return
    }
    exportMutation.mutate()
  }

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <input
              type="text"
              placeholder={t.reasonDiscipline.search}
              value={searchInputValue}
              onChange={(e) => setSearchInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder-gray-400 w-64"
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
              {t.reasonDiscipline.add}
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={filteredData.length === 0 || isExporting || !canExport}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.reasonDiscipline.exporting : t.reasonDiscipline.export}
            </Button>
          </div>
        </div>

        {/* Loading overlay khi export */}
        {isExporting && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Đang xuất Excel...</span>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Đang tải...</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            key="reason-discipline-table"
            rowData={filteredData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={handleFilterChanged}
            onGridReady={handleGridReady}
            getRowId={(params: any) => params.data.reason_ID}
          />
        )}

        <AddReasonDisciplineDialog
          open={showAddModal}
          onOpenChange={setShowAddModal}
          onSuccess={handleAddSuccess}
        />
        <EditReasonDisciplineDialog
          open={showEditModal}
          reasonDiscipline={selectedItem}
          onOpenChange={setShowEditModal}
          onSuccess={handleEditSuccess}
        />
        <DeleteReasonDisciplineDialog
          open={showDeleteModal}
          data={selectedItem}
          onOpenChange={setShowDeleteModal}
          onSuccess={handleDeleteSuccess}
        />
      </div>
    </>
  )
})

export default ReasonDisciplinePage
