import { useState, useMemo, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Plus, Edit, Trash2, Download, Loader2 } from 'lucide-react'
import { getUnionChildWellStudyingApi, type UnionChildWellStudying } from './api'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import AddUnionChildWellStudyingDialog from './AddUnionChildWellStudyingDialog'
import DeleteUnionChildWellStudyingDialog from './DeleteUnionChildWellStudyingDialog'
import { useLanguage } from '@/shared/i18n/useLanguage'
import ListFilter from '@/shared/components/ListFilter'

const ITEMS_PER_PAGE = 50

export default function UnionChildWellStudyingTab() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(() => localStorage.getItem('unionChildWellStudying_year') || currentYear.toString())
  const [hasSearched, setHasSearched] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionChildWellStudying | null>(null)
  const [displayedData, setDisplayedData] = useState<UnionChildWellStudying[]>([])
  const [deletingRow, setDeletingRow] = useState<UnionChildWellStudying | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const searchInProgressRef = useRef(false)

  useEffect(() => {
    localStorage.setItem('unionChildWellStudying_year', year)
  }, [year])

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: childList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionChildWellStudying', year, hasSearched],
    queryFn: async () => {
      const response = await getUnionChildWellStudyingApi(year)
      return response.data.data || []
    },
    enabled: hasSearched,
  })

  const columns: ColDef<UnionChildWellStudying>[] = useMemo(() => [
    {
      headerName: t.union.childStudying.columns.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    {
      headerName: t.union.childStudying.columns.actions,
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
            title={t.union.childStudying.buttons.edit}
          >
            <Edit className="w-4 h-4 text-yellow-600" />
          </button>
          <button
            onClick={() => setDeletingRow(params.data)}
            className="p-1 rounded hover:bg-red-100"
            title={t.union.childStudying.buttons.delete}
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      )
    },
    { field: 'person_ID', headerName: t.union.childStudying.columns.personId, width: 100, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'person_Name', headerName: t.union.childStudying.columns.personName, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'department_Current', headerName: t.union.childStudying.columns.department, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'zones', headerName: t.union.childStudying.columns.zones, width: 110, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'tenChongVo', headerName: t.union.childStudying.columns.spouseName, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'tenCon', headerName: t.union.childStudying.columns.childName, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'namSinh', headerName: t.union.childStudying.columns.birthYear, width: 110, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'lop', headerName: t.union.childStudying.columns.class, width: 80, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'noiHoc', headerName: t.union.childStudying.columns.place, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'remark', headerName: t.union.childStudying.columns.remark, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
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
    searchInProgressRef.current = false
  }, [year])

  const handleExport = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : childList
    if (dataToExport.length === 0) {
      toast({
        title: t.union.common.error,
        description: t.union.childStudying.dialog.noDataExport,
        variant: 'destructive',
      })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))
      const columnsData = [
        { field: 'stt', headerName: t.union.childStudying.columns.stt, width: 60 },
        { field: 'person_ID', headerName: t.union.childStudying.columns.personId, width: 100 },
        { field: 'person_Name', headerName: t.union.childStudying.columns.personName, width: 150 },
        { field: 'department_Current', headerName: t.union.childStudying.columns.department, width: 120 },
        { field: 'zones', headerName: t.union.childStudying.columns.zones, width: 110 },
        { field: 'tenChongVo', headerName: t.union.childStudying.columns.spouseName, width: 150 },
        { field: 'tenCon', headerName: t.union.childStudying.columns.childName, width: 150 },
        { field: 'namSinh', headerName: t.union.childStudying.columns.birthYear, width: 100 },
        { field: 'lop', headerName: t.union.childStudying.columns.class, width: 80 },
        { field: 'noiHoc', headerName: t.union.childStudying.columns.place, width: 150 },
        { field: 'remark', headerName: t.union.childStudying.columns.remark, width: 150 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, t.union.childStudying.title, savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ConDoanVienHocGioi_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast({
        title: t.union.common.success,
        description: t.union.childStudying.dialog.exportSuccess,
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: t.union.common.error,
        description: t.union.childStudying.dialog.exportFailed,
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <style>
        {TABLE_HEADER_STYLE}
        {`
          .ag-header-cell-text {
            white-space: pre-line !important;
            line-height: 1.2 !important;
          }
        `}
      </style>
      {isExporting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{t.union.common.exporting}</span>
          </div>
        </div>
      )}
      <div className="flex justify-between items-center mb-1 pb-1 gap-2">
        <div className="flex gap-1.5 items-center">
          <label className="text-xs font-medium text-gray-700">{t.union.childStudying.labels.year}</label>
          <div className="w-24">
            <Combobox
              options={yearOptions}
              value={year}
              onValueChange={setYear}
              placeholder={t.union.childStudying.labels.selectYear}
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
            {isLoading ? t.union.common.loading : t.union.childStudying.buttons.search}
          </Button>
        </div>
        <div className="flex gap-1.5">
          <Button
            onClick={() => setShowAddDialog(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            {t.union.childStudying.buttons.add}
          </Button>
          <Button
            onClick={handleExport}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={childList.length === 0 || isExporting}
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            {isExporting ? t.union.common.exporting : t.union.childStudying.buttons.export}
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
      ) : childList.length > 0 ? (
        <>
          <StandardDataTable
            rowData={childList}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
          />
          <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
              <span className="text-xs font-bold text-gray-700">{t.union.common.total}</span>
              <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : childList).length.toLocaleString('vi-VN')}</span>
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
      <AddUnionChildWellStudyingDialog open={showAddDialog} onOpenChange={setShowAddDialog} onSuccess={refetch} year={year} />
      <AddUnionChildWellStudyingDialog open={!!editingRow} onOpenChange={(open) => !open && setEditingRow(null)} onSuccess={refetch} editingData={editingRow} year={year} />
      <DeleteUnionChildWellStudyingDialog open={!!deletingRow} onOpenChange={(open) => !open && setDeletingRow(null)} onSuccess={refetch} data={deletingRow} />
    </div>
  )
}
