import React, { useState, useMemo, memo, useRef, useCallback } from 'react'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type Job } from './api'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import ListFilter from '@/shared/components/ListFilter'
import { useJobs } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddJobDialog from './AddJobDialog'
import EditJobDialog from './EditJobDialog'
import DeleteJobDialog from './DeleteJobDialog'
import { Download, Plus, Edit2, Trash2, Loader2 } from 'lucide-react'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50

const JobPage = memo(function JobPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { t } = useLanguage()
  const { data: jobs = [], isLoading } = useJobs()
  const jobList: Job[] = Array.isArray(jobs) ? jobs : (jobs as any)?.data || []

  const { data: permissions } = useCurrentUserPermissions('DM-CV')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<Job | null>(null)
  const [displayedData, setDisplayedData] = useState<Job[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const gridRef = useRef<any>(null)
  const [searchInputValue, setSearchInputValue] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('')

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  const [columns] = useState<ColDef<Job>[]>(() => [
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
    { field: 'job_Serial_Key', headerName: 'Mã công việc', width: 150, pinned: 'left', filter: ListFilter },
    { field: 'job_Name', headerName: 'Tên công việc', width: 250, pinned: 'left', filter: ListFilter },
    { field: 'remark', headerName: 'Ghi chú', width: 200, filter: ListFilter },
    {
      field: 'job_Toxic',
      headerName: 'Độc hại',
      width: 100,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            checked={params.value}
            disabled
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
    },
    {
      field: 'job_status',
      headerName: 'Trực tiếp',
      width: 100,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            checked={params.value}
            disabled
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
    },
    {
      field: 'indirect',
      headerName: 'Gián tiếp',
      width: 100,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            checked={params.value}
            disabled
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
    },
    {
      field: 'job_Hide',
      headerName: 'Không sử dụng',
      width: 130,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            checked={params.value}
            disabled
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{ accentColor: params.value ? '#2563eb' : '#9ca3af' }}
          />
        </div>
      ),
    },
  ])

  // Client-side filtering
  const filteredData = useMemo(() => {
    if (!activeSearchQuery.trim()) return jobList
    const search = activeSearchQuery.toLowerCase().trim()
    return jobList.filter(item =>
      (item.job_Serial_Key || '').toLowerCase().includes(search) ||
      (item.job_Name || '').toLowerCase().includes(search) ||
      (item.remark || '').toLowerCase().includes(search)
    )
  }, [jobList, activeSearchQuery])

  const handleSearch = useCallback(() => {
    setActiveSearchQuery(searchInputValue)
  }, [searchInputValue])

  const handleAddSuccess = useCallback((newItem: Job) => {
    if (newItem) {
      queryClient.setQueryData(['jobs'], (oldData: Job[] | undefined) => {
        if (!oldData) return [newItem]
        return [...oldData, newItem]
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ add: [newItem] })
      }
      setDisplayedData(prev => [...prev, newItem])
    }
  }, [queryClient])

  const handleEditSuccess = useCallback((updatedItem: Job) => {
    if (updatedItem) {
      queryClient.setQueryData(['jobs'], (oldData: Job[] | undefined) => {
        if (!oldData) return [updatedItem]
        return oldData.map(item => item.job_Serial_Key === updatedItem.job_Serial_Key ? updatedItem : item)
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ update: [updatedItem] })
      }
      setDisplayedData(prev => prev.map(item => item.job_Serial_Key === updatedItem.job_Serial_Key ? updatedItem : item))
    }
  }, [queryClient])

  const handleDeleteSuccess = useCallback((deletedId: string) => {
    queryClient.setQueryData(['jobs'], (oldData: Job[] | undefined) => {
      if (!oldData) return []
      return oldData.filter(item => item.job_Serial_Key !== deletedId)
    })

    if (gridRef.current) {
      const nodeToRemove = gridRef.current.getRowNode(deletedId)
      if (nodeToRemove) {
        gridRef.current.applyTransaction({ remove: [nodeToRemove.data] })
      }
    }
    setDisplayedData(prev => prev.filter(item => item.job_Serial_Key !== deletedId))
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
          { field: 'job_Serial_Key', headerName: 'Mã công việc', width: 150 },
          { field: 'job_Name', headerName: 'Tên công việc', width: 250 },
          { field: 'remark', headerName: 'Ghi chú', width: 200 },
          { field: 'job_Toxic', headerName: 'Độc hại', width: 100 },
          { field: 'job_status', headerName: 'Trực tiếp', width: 100 },
          { field: 'indirect', headerName: 'Gián tiếp', width: 100 },
          { field: 'job_Hide', headerName: 'Không sử dụng', width: 130 },
        ]
        const savedConfig = useExcelConfigStore.getState().config || undefined
        const buffer = await exportToExcel(dataWithSTT, columnsData, 'Danh Mục Công Việc', savedConfig)
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `CongViec_${new Date().toISOString().split('T')[0]}.xlsx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } finally {
        setIsExporting(false)
      }
    },
    onSuccess: () => {
      toast({ title: t.job.success, description: t.job.exportSuccess, variant: 'success' })
    },
    onError: () => {
      toast({ title: t.job.error, description: t.job.exportFailed, variant: 'destructive' })
    },
  })

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast({ title: t.job.error, description: t.job.noData, variant: 'destructive' })
      return
    }
    exportMutation.mutate()
  }

  const handleDelete = (item: Job) => {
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
              placeholder="Tìm theo mã, tên công việc..."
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
              {t.job.add}
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={filteredData.length === 0 || isExporting || !canExport}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.job.exporting : t.job.export}
            </Button>
          </div>
        </div>

        {isExporting && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">{t.job.exporting}</span>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative mx-1">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.job.loading}</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            key="job-table"
            rowData={filteredData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
            onGridReady={(params) => gridRef.current = params.api}
            getRowId={(params: any) => params.data.job_Serial_Key}
          />
        )}

        <AddJobDialog
          open={showAddModal}
          onOpenChange={setShowAddModal}
          onSuccess={handleAddSuccess}
        />
        <EditJobDialog
          open={showEditModal}
          onOpenChange={setShowEditModal}
          onSuccess={handleEditSuccess}
          data={selectedItem}
        />
        <DeleteJobDialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onSuccess={handleDeleteSuccess}
          data={selectedItem}
        />
      </div>
    </>
  )
})

export default JobPage
