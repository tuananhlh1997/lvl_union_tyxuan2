import { useState, useMemo, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Edit, Trash2, Download, Loader2 } from 'lucide-react'
import { getUnionMidAutumnSupportApi, type UnionMidAutumnSupport } from './api'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import AddUnionMidAutumnSupportDialog from './AddUnionMidAutumnSupportDialog'
import DeleteUnionMidAutumnSupportDialog from './DeleteUnionMidAutumnSupportDialog'

const ITEMS_PER_PAGE = 50

import { useLanguage } from '@/shared/i18n/useLanguage'

export default function UnionMidAutumnSupportTab() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(() => localStorage.getItem('unionMidAutumnSupport_year') || currentYear.toString())
  const [hasSearched, setHasSearched] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionMidAutumnSupport | null>(null)
  const [displayedData, setDisplayedData] = useState<UnionMidAutumnSupport[]>([])
  const [deletingRow, setDeletingRow] = useState<UnionMidAutumnSupport | null>(null)
  const [selectedMembers, setSelectedMembers] = useState<UnionMidAutumnSupport[]>([])
  const [selectedCount, setSelectedCount] = useState(0)
  const [isExporting, setIsExporting] = useState(false)
  const gridApiRef = useRef<any>(null)
  const searchInProgressRef = useRef(false)

  useEffect(() => {
    localStorage.setItem('unionMidAutumnSupport_year', year)
  }, [year])

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: supportList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionMidAutumnSupport', year, hasSearched],
    queryFn: async () => {
      const response = await getUnionMidAutumnSupportApi(year)
      return response.data.data || []
    },
    enabled: hasSearched,
  })

  const selectionColumnDef = useMemo(() => ({
    width: 50,
    minWidth: 50,
    maxWidth: 50,
    pinned: 'left' as const,
    lockPosition: 'left' as const,
    cellClass: 'ag-center-aligned',
    headerClass: 'ag-center-aligned',
    resizable: false,
    suppressMovable: true,
  }), [])

  const handleSelectionChanged = (params: any) => {
    const selectedNodes = params.api.getSelectedNodes()
    const selectedData = selectedNodes.map((node: any) => node.data)
    setSelectedMembers(selectedData)
    setSelectedCount(selectedData.length)
  }

  const columns: ColDef<UnionMidAutumnSupport>[] = useMemo(() => [
    {
      headerName: t.union.midAutumn.columns.actions,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => setEditingRow(params.data)}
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
      headerName: t.union.midAutumn.columns.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    { field: 'person_ID', headerName: t.union.midAutumn.columns.personId, width: 100, filter: true },
    { field: 'person_Name', headerName: t.union.midAutumn.columns.personName, width: 150, filter: true },
    { field: 'department_Current', headerName: t.union.midAutumn.columns.department, width: 120, filter: true },
    { field: 'tenChongVo', headerName: t.union.midAutumn.columns.spouseName, width: 150, filter: true },
    { field: 'tenCon', headerName: t.union.midAutumn.columns.childName, width: 150, filter: true },
    { field: 'namsinh', headerName: t.union.midAutumn.columns.yearOfBirth, width: 100, filter: true },
    { field: 'money', headerName: t.union.midAutumn.columns.supportMoney, width: 120, filter: true, valueFormatter: (params: any) => params.value ? params.value.toLocaleString('vi-VN') : '-' },
  ], [t])

  const handleSearch = () => {
    if (searchInProgressRef.current) return
    searchInProgressRef.current = true
    setHasSearched(true)
    refetch()
  }

  useEffect(() => {
    if (!isLoading) {
      searchInProgressRef.current = false
    }
  }, [isLoading])

  useEffect(() => {
    setHasSearched(false)
    setDisplayedData([])
    setSelectedMembers([])
    setSelectedCount(0)
    searchInProgressRef.current = false
  }, [year])

  const handleExport = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : supportList
    if (dataToExport.length === 0) {
      toast({ title: t.union.common.error, description: t.union.common.noDataToExport, variant: 'destructive' })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({
        ...item,
        stt: index + 1
      }))
      const columnsData = [
        { field: 'stt', headerName: t.union.midAutumn.columns.stt, width: 60 },
        { field: 'person_ID', headerName: t.union.midAutumn.columns.personId, width: 100 },
        { field: 'person_Name', headerName: t.union.midAutumn.columns.personName, width: 150 },
        { field: 'department_Current', headerName: t.union.midAutumn.columns.department, width: 120 },
        { field: 'tenChongVo', headerName: t.union.midAutumn.columns.spouseName, width: 150 },
        { field: 'tenCon', headerName: t.union.midAutumn.columns.childName, width: 150 },
        { field: 'namsinh', headerName: t.union.midAutumn.columns.yearOfBirth, width: 100 },
        { field: 'money', headerName: t.union.midAutumn.columns.supportMoney, width: 120 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, t.union.midAutumn.title, savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `HoTroTrungThu_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast({ title: t.union.common.success, description: t.union.common.exportSuccess, variant: 'success' })
    } catch (error) {
      toast({ title: t.union.common.error, description: t.union.common.exportFailed, variant: 'destructive' })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <>
      {isExporting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{t.union.common.exporting}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <label className="text-xs font-medium text-gray-700">{t.union.common.year}</label>
            <div className="w-24">
              <Combobox
                options={yearOptions}
                value={year}
                onValueChange={setYear}
                placeholder={t.union.midAutumn.placeholders.chooseYear}
                compact
                width="w-full"
              />
            </div>
            <Button
              onClick={handleSearch}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
              disabled={isLoading}
            >
              {isLoading ? t.union.common.loading : t.union.common.search}
            </Button>
          </div>
          <div className="flex gap-1.5">
            {selectedCount > 0 && (
              <Button
                onClick={() => setEditingRow(selectedMembers[0])}
                size="sm"
                className="!px-2 !py-1 !h-8 !text-xs !bg-yellow-600 hover:!bg-yellow-700 !text-white"
              >
                <Edit className="h-3.5 w-3.5 mr-1" />
                {t.union.common.edit} {selectedCount}
              </Button>
            )}
            <Button
              onClick={handleExport}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={supportList.length === 0 || isExporting}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.union.common.exporting : t.union.common.exportExcel}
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
              <p>{t.union.common.pleaseSearchFirst}</p>
            </div>
          </div>
        ) : supportList.length > 0 ? (
          <>
            <StandardDataTable
              rowData={supportList}
              columnDefs={columns}
              paginationPageSize={ITEMS_PER_PAGE}
              onFilterChanged={(data) => setDisplayedData(data)}
              onGridReady={(params) => {
                gridApiRef.current = params.api
              }}
              onSelectionChanged={handleSelectionChanged}
              rowSelection={{
                mode: 'multiRow',
                checkboxes: true,
                headerCheckbox: true,
                enableClickSelection: false,
              }}
              selectionColumnDef={selectionColumnDef}
            />
            <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
                <span className="text-xs font-bold text-gray-700">{t.union.midAutumn.stats.total}</span>
                <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : supportList).length.toLocaleString('vi-VN')}</span>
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
        <AddUnionMidAutumnSupportDialog open={showAddDialog} onOpenChange={setShowAddDialog} onSuccess={refetch} year={year} />
        <AddUnionMidAutumnSupportDialog open={!!editingRow && selectedCount <= 1} onOpenChange={(open) => !open && setEditingRow(null)} onSuccess={refetch} editingData={editingRow} year={year} />
        <AddUnionMidAutumnSupportDialog open={!!editingRow && selectedCount > 1} onOpenChange={(open) => !open && setEditingRow(null)} onSuccess={refetch} editingMultiple selectedMembers={selectedMembers} year={year} />
        <DeleteUnionMidAutumnSupportDialog open={!!deletingRow} onOpenChange={(open) => !open && setDeletingRow(null)} onSuccess={refetch} data={deletingRow} />
      </div>
    </>
  )
}
