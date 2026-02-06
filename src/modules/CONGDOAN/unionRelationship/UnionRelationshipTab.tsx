import { useState, useMemo, useRef, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { StandardDataTable } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Download, Edit, Trash2 } from 'lucide-react'
import { getUnionRelationshipApi, type UnionRelationship } from './api'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useAuthStore } from '@/modules/auth/authStore'
import AddUnionRelationshipDialog from './AddUnionRelationshipDialog'
import DeleteUnionRelationshipDialog from './DeleteUnionRelationshipDialog'

const ITEMS_PER_PAGE = 50

import { useLanguage } from '@/shared/i18n/useLanguage'

export default function UnionRelationshipTab() {
  const { t } = useLanguage()
  const user = useAuthStore((s) => s.user)
  const [displayedData, setDisplayedData] = useState<UnionRelationship[]>([])
  const [personSerialKey, setPersonSerialKey] = useState('')
  const [searchKey, setSearchKey] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<(UnionRelationship & { personSerialKeyOriginal?: string; createIdOriginal?: string }) | null>(null)
  const [deletingRow, setDeletingRow] = useState<UnionRelationship | null>(null)
  const personSerialKeyRef = useRef('')
  const createIdRef = useRef('')
  const gridApiRef = useRef<any>(null)
  const searchInProgressRef = useRef(false)

  const { data: relationshipList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionRelationship', searchKey],
    queryFn: async () => {
      const response = await getUnionRelationshipApi(searchKey)
      return response.data.data || []
    },
    enabled: !!searchKey,
  })

  const columns: ColDef<UnionRelationship>[] = useMemo(() => [
    {
      headerName: t.union.relationship.columns.actions,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => {
              setEditingRow({ ...params.data, personSerialKeyOriginal: personSerialKeyRef.current, createIdOriginal: createIdRef.current })
            }}
            className="p-1 rounded hover:bg-yellow-100"
            title={t.union.common.edit}
          >
            <Edit className="w-4 h-4 text-yellow-600" />
          </button>
          <button
            onClick={() => setDeletingRow(params.data)}
            className="p-1 rounded hover:bg-red-100"
            title={t.union.common.delete}
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      )
    },
    {
      headerName: t.union.relationship.columns.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    { field: 'relationship_Name', headerName: t.union.relationship.columns.relationName, width: 150, filter: true },
    { field: 'person_Relationship_Name', headerName: t.union.relationship.columns.relationType, width: 120, filter: true },
    { field: 'birthDay', headerName: t.union.relationship.columns.birthday, width: 120, filter: true },
    { field: 'is_Year_Of_Birth', headerName: t.union.relationship.columns.onlyYear, width: 130, filter: true, valueFormatter: (params: any) => params.value ? t.union.common.yes : t.union.common.no },
    { field: 'is_Work', headerName: t.union.relationship.columns.isWorking, width: 130, filter: true, valueFormatter: (params: any) => params.value ? t.union.common.yes : t.union.common.no },
    { field: 'homie_ID', headerName: t.union.relationship.columns.cardNo, width: 100, filter: true },
  ], [t])

  const handleSearch = () => {
    if (searchInProgressRef.current) return
    if (!personSerialKey.trim()) {
      toast({
        title: t.union.common.error,
        description: t.union.relationship.messages.pleaseEnterEmpId,
        variant: 'destructive',
      })
      return
    }
    personSerialKeyRef.current = personSerialKey
    createIdRef.current = personSerialKey
    searchInProgressRef.current = true
    setSearchKey(personSerialKey)
    setHasSearched(true)
  }

  useEffect(() => {
    if (!isLoading) {
      searchInProgressRef.current = false
    }
  }, [isLoading])

  const exportMutation = useMutation({
    mutationFn: async () => {
      const dataToExport = displayedData.length > 0 ? displayedData : relationshipList
      const dataWithSTT = dataToExport.map((item, index) => ({
        ...item,
        STT: index + 1,
      }))
      const columnsData = [
        { field: 'STT', headerName: 'STT', width: 60 },
        ...columns
          .filter(col => col.field)
          .map(col => ({
            field: col.field,
            headerName: col.headerName || col.field,
            width: col.width || 100,
          }))
      ]
      // Lấy config đã lưu từ store
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, 'Mối Quan Hệ', savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `MoiQuanHe_${personSerialKey}_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: t.union.common.exportSuccess,
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t.union.common.error,
        description: t.union.common.exportFailed,
        variant: 'destructive',
      })
    },
  })

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-1 pb-1 gap-2">
        <div className="flex gap-1.5 items-center">
          <label className="text-xs font-medium text-gray-700">{t.union.relationship.labels.empId}:</label>
          <input
            type="text"
            placeholder={t.union.relationship.placeholders.enterEmpId}
            value={personSerialKey}
            onChange={(e) => setPersonSerialKey(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-40"
          />
          <Button
            onClick={handleSearch}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
            disabled={isLoading}
          >
            {isLoading ? t.union.common.loading : t.union.common.searchButton}
          </Button>
        </div>
        <div className="flex gap-1.5">
          <Button
            onClick={() => setShowAddDialog(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
            disabled={!hasSearched || !personSerialKey}
          >
            <Edit className="h-3.5 w-3.5 mr-1" />
            {t.union.common.add}
          </Button>
          <Button
            onClick={() => exportMutation.mutate()}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={relationshipList.length === 0 || exportMutation.isPending}
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            {exportMutation.isPending ? t.union.common.exporting : t.union.common.exportExcel}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.loading}</p>
          </div>
        </div>
      ) : !hasSearched ? (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.relationship.messages.pleaseEnterEmpIdSearch}</p>
          </div>
        </div>
      ) : relationshipList.length > 0 ? (
        <>
          <StandardDataTable
            rowData={relationshipList}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
            onGridReady={(params) => {
              gridApiRef.current = params.api
            }}
          />
          <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
              <span className="text-xs font-bold text-gray-700">{t.union.common.total}</span>
              <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : relationshipList).length.toLocaleString('vi-VN')}</span>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.noData}</p>
          </div>
        </div>
      )}
      <AddUnionRelationshipDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        personSerialKey={personSerialKey}
        createId={personSerialKey}
        onSuccess={() => refetch()}
      />
      <AddUnionRelationshipDialog
        open={!!editingRow}
        onOpenChange={(open) => !open && setEditingRow(null)}
        personSerialKey={editingRow?.personSerialKeyOriginal || personSerialKey}
        createId={editingRow?.createIdOriginal || personSerialKey}
        editingData={editingRow}
        onSuccess={() => refetch()}
      />
      <DeleteUnionRelationshipDialog
        open={!!deletingRow}
        onOpenChange={(open) => !open && setDeletingRow(null)}
        data={deletingRow}
        personSerialKey={personSerialKey}
        onSuccess={() => refetch()}
      />
    </div>
  )
}
