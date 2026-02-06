import React, { useState, useMemo, memo, useRef, useCallback } from 'react'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type Decided } from './api'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import ListFilter from '@/shared/components/ListFilter'
import { useDecideds } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddDecidedDialog from './AddDecidedDialog'
import EditDecidedDialog from './EditDecidedDialog'
import DeleteDecidedDialog from './DeleteDecidedDialog'
import { Download, Plus, Edit2, Trash2, Loader2 } from 'lucide-react'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50

const DecidedPage = memo(function DecidedPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { t } = useLanguage()
  const { data: decideds = [], isLoading } = useDecideds()
  const decidedList: Decided[] = Array.isArray(decideds) ? decideds : (decideds as any)?.data || []

  const { data: permissions } = useCurrentUserPermissions('DM-QD')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<Decided | null>(null)
  const [displayedData, setDisplayedData] = useState<Decided[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const gridRef = useRef<any>(null)
  const [searchInputValue, setSearchInputValue] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('')

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  const [columns] = useState<ColDef<Decided>[]>(() => [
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
    { field: 'decided_Serial_Key', headerName: 'Mã quyết định', width: 200, pinned: 'left', filter: ListFilter },
    { field: 'decided_Name', headerName: 'Tên quyết định', width: 400, pinned: 'left', filter: ListFilter },
    { field: 'remark', headerName: 'Ghi chú', width: 300, filter: ListFilter },
  ])

  // Client-side filtering
  const filteredData = useMemo(() => {
    if (!activeSearchQuery.trim()) return decidedList
    const search = activeSearchQuery.toLowerCase().trim()
    return decidedList.filter(item =>
      (item.decided_Serial_Key || '').toLowerCase().includes(search) ||
      (item.decided_Name || '').toLowerCase().includes(search) ||
      (item.remark || '').toLowerCase().includes(search)
    )
  }, [decidedList, activeSearchQuery])

  const handleSearch = useCallback(() => {
    setActiveSearchQuery(searchInputValue)
  }, [searchInputValue])

  const handleAddSuccess = useCallback((newItem: Decided) => {
    if (newItem) {
      queryClient.setQueryData(['decideds'], (oldData: Decided[] | undefined) => {
        if (!oldData) return [newItem]
        return [...oldData, newItem]
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ add: [newItem] })
      }
      setDisplayedData(prev => [...prev, newItem])
    }
  }, [queryClient])

  const handleEditSuccess = useCallback((updatedItem: Decided) => {
    if (updatedItem) {
      queryClient.setQueryData(['decideds'], (oldData: Decided[] | undefined) => {
        if (!oldData) return [updatedItem]
        return oldData.map(item => item.decided_Serial_Key === updatedItem.decided_Serial_Key ? updatedItem : item)
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ update: [updatedItem] })
      }
      setDisplayedData(prev => prev.map(item => item.decided_Serial_Key === updatedItem.decided_Serial_Key ? updatedItem : item))
    }
  }, [queryClient])

  const handleDeleteSuccess = useCallback((deletedId: string) => {
    queryClient.setQueryData(['decideds'], (oldData: Decided[] | undefined) => {
      if (!oldData) return []
      return oldData.filter(item => item.decided_Serial_Key !== deletedId)
    })

    if (gridRef.current) {
      const nodeToRemove = gridRef.current.getRowNode(deletedId)
      if (nodeToRemove) {
        gridRef.current.applyTransaction({ remove: [nodeToRemove.data] })
      }
    }
    setDisplayedData(prev => prev.filter(item => item.decided_Serial_Key !== deletedId))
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
          { field: 'decided_Serial_Key', headerName: 'Mã quyết định', width: 200 },
          { field: 'decided_Name', headerName: 'Tên quyết định', width: 400 },
          { field: 'remark', headerName: 'Ghi chú', width: 300 },
        ]
        const savedConfig = useExcelConfigStore.getState().config || undefined
        const buffer = await exportToExcel(dataWithSTT, columnsData, 'Danh Mục Quyết Định', savedConfig)
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `QuyetDinh_${new Date().toISOString().split('T')[0]}.xlsx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } finally {
        setIsExporting(false)
      }
    },
    onSuccess: () => {
      toast({ title: t.decided.success, description: t.decided.exportSuccess, variant: 'success' })
    },
    onError: () => {
      toast({ title: t.decided.error, description: t.decided.exportFailed, variant: 'destructive' })
    },
  })

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast({ title: t.decided.error, description: t.decided.noData, variant: 'destructive' })
      return
    }
    exportMutation.mutate()
  }

  const handleDelete = (item: Decided) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white">
        <div className="flex justify-between items-center mb-1 pb-1 px-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <input
              type="text"
              placeholder="Tìm theo mã, tên quyết định..."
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
              {t.decided.add}
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={filteredData.length === 0 || isExporting || !canExport}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.decided.exporting : t.decided.export}
            </Button>
          </div>
        </div>

        {isExporting && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">{t.decided.exporting}</span>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative mx-1">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.decided.loading}</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            key="decided-table"
            rowData={filteredData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
            onGridReady={(params) => gridRef.current = params.api}
            getRowId={(params: any) => params.data.decided_Serial_Key}
          />
        )}

        <AddDecidedDialog
          open={showAddModal}
          onOpenChange={setShowAddModal}
          onSuccess={handleAddSuccess}
        />
        <EditDecidedDialog
          open={showEditModal}
          onOpenChange={setShowEditModal}
          onSuccess={handleEditSuccess}
          data={selectedItem}
        />
        <DeleteDecidedDialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onSuccess={handleDeleteSuccess}
          data={selectedItem}
        />
      </div>
    </>
  )
})

export default DecidedPage
