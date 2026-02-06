import React, { useState, useMemo, memo, useRef, useCallback } from 'react'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type ComputerSkill } from './api'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import ListFilter from '@/shared/components/ListFilter'
import { useComputerSkills } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import AddComputerSkillDialog from './AddComputerSkillDialog'
import EditComputerSkillDialog from './EditComputerSkillDialog'
import DeleteComputerSkillDialog from './DeleteComputerSkillDialog'
import { Download, Plus, Edit2, Trash2, Loader2 } from 'lucide-react'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50

const ComputerSkillPage = memo(function ComputerSkillPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { t } = useLanguage()
  const { data: computerSkills = [], isLoading, refetch } = useComputerSkills()
  const skillList: ComputerSkill[] = Array.isArray(computerSkills) ? computerSkills : (computerSkills as any)?.data || []
  // DM-CCTH là mã quyền cho Chứng chỉ tin học (ComputerSkill)
  const { data: permissions } = useCurrentUserPermissions('DM-CCTH')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ComputerSkill | null>(null)
  const [displayedData, setDisplayedData] = useState<ComputerSkill[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const gridRef = useRef<any>(null)
  const [searchInputValue, setSearchInputValue] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('')

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  const [columns] = useState<ColDef<ComputerSkill>[]>(() => [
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
    { field: 'computer_Skill_ID', headerName: 'Mã trình độ', width: 150, pinned: 'left', filter: ListFilter },
    { field: 'computer_Skill_Name', headerName: 'Tên trình độ', width: 250, pinned: 'left', filter: ListFilter },
    { field: 'remark', headerName: 'Ghi chú', width: 300, filter: ListFilter, valueFormatter: (params: any) => params.value || '-' },
  ])

  // Client-side filtering - chỉ filter khi nhấn Enter
  const filteredData = useMemo(() => {
    if (!activeSearchQuery.trim()) return skillList
    const search = activeSearchQuery.toLowerCase().trim()
    return skillList.filter(item =>
      (item.computer_Skill_ID || '').toLowerCase().includes(search) ||
      (item.computer_Skill_Name || '').toLowerCase().includes(search) ||
      (item.remark || '').toLowerCase().includes(search)
    )
  }, [skillList, activeSearchQuery])

  // Xử lý tìm kiếm khi nhấn Enter
  const handleSearch = useCallback(() => {
    setActiveSearchQuery(searchInputValue)
  }, [searchInputValue])

  const handleRefreshData = async () => {
    await refetch()
  }

  // Optimistic update: thêm mới vào cache mà không cần gọi lại API
  const handleAddSuccess = useCallback((newItem: ComputerSkill) => {
    if (newItem) {
      queryClient.setQueryData(['computerSkills'], (oldData: ComputerSkill[] | undefined) => {
        if (!oldData) return [newItem]
        return [...oldData, newItem]
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ add: [newItem] })
      }

      setDisplayedData(prev => [...prev, newItem])
    }
  }, [queryClient])

  // Optimistic update: cập nhật vào cache mà không cần gọi lại API
  const handleEditSuccess = useCallback((updatedItem: ComputerSkill) => {
    if (updatedItem) {
      queryClient.setQueryData(['computerSkills'], (oldData: ComputerSkill[] | undefined) => {
        if (!oldData) return [updatedItem]
        return oldData.map(item => item.computer_Skill_ID === updatedItem.computer_Skill_ID ? updatedItem : item)
      })

      if (gridRef.current) {
        gridRef.current.applyTransaction({ update: [updatedItem] })
      }

      setDisplayedData(prev => prev.map(item => item.computer_Skill_ID === updatedItem.computer_Skill_ID ? updatedItem : item))
    }
  }, [queryClient])

  // Optimistic update: xóa khỏi cache mà không cần gọi lại API
  const handleDeleteSuccess = useCallback((deletedId: string) => {
    queryClient.setQueryData(['computerSkills'], (oldData: ComputerSkill[] | undefined) => {
      if (!oldData) return []
      return oldData.filter(item => item.computer_Skill_ID !== deletedId)
    })

    if (gridRef.current) {
      const nodeToRemove = gridRef.current.getRowNode(deletedId)
      if (nodeToRemove) {
        gridRef.current.applyTransaction({ remove: [nodeToRemove.data] })
      }
    }

    setDisplayedData(prev => prev.filter(item => item.computer_Skill_ID !== deletedId))
  }, [queryClient])

  // Local Excel export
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
          { field: 'computer_Skill_ID', headerName: 'Mã trình độ', width: 150 },
          { field: 'computer_Skill_Name', headerName: 'Tên trình độ', width: 250 },
          { field: 'remark', headerName: 'Ghi chú', width: 300 },
        ]
        const savedConfig = useExcelConfigStore.getState().config || undefined
        const buffer = await exportToExcel(dataWithSTT, columnsData, 'Danh Mục Trình Độ Tin Học', savedConfig)
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `TinHoc_${new Date().toISOString().split('T')[0]}.xlsx`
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
        title: t.computerSkill.success,
        description: t.computerSkill.exportSuccess,
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t.computerSkill.error,
        description: t.computerSkill.exportFailed,
        variant: 'destructive',
      })
    },
  })

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast({
        title: t.computerSkill.error,
        description: t.computerSkill.noData,
        variant: 'destructive',
      })
      return
    }
    exportMutation.mutate()
  }

  const handleDelete = (item: ComputerSkill) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <input
              type="text"
              placeholder="Tìm kiếm mã, tên trình độ..."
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
              {t.computerSkill.add}
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={filteredData.length === 0 || isExporting || !canExport}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.computerSkill.exporting : t.computerSkill.export}
            </Button>
          </div>
        </div>

        {/* Loading overlay khi export */}
        {isExporting && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">{t.computerSkill.exporting}</span>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.computerSkill.loading}</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            key="computerSkill-table"
            rowData={filteredData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
            onGridReady={(params) => gridRef.current = params.api}
            getRowId={(params: any) => params.data.computer_Skill_ID}
          />
        )}

        <AddComputerSkillDialog
          open={showAddModal}
          onOpenChange={setShowAddModal}
          onSuccess={handleAddSuccess}
        />
        <EditComputerSkillDialog
          open={showEditModal}
          onOpenChange={setShowEditModal}
          onSuccess={handleEditSuccess}
          data={selectedItem}
        />
        <DeleteComputerSkillDialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onSuccess={handleDeleteSuccess}
          data={selectedItem}
        />
      </div>
    </>
  )
})

export default ComputerSkillPage
