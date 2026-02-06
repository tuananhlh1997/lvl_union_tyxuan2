import { useState, useMemo, useEffect, useRef } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Plus, Edit, Trash2, Download, Loader2, FileText } from 'lucide-react'
import { getUnionGoldHeartFundApi, updateUnionGoldHeartFundApi, type UnionGoldHeartFund } from './api'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import AddUnionGoldHeartFundDialog from './AddUnionGoldHeartFundDialog'
import DeleteUnionGoldHeartFundDialog from './DeleteUnionGoldHeartFundDialog'
import { useLanguage } from '@/shared/i18n/useLanguage'
import ListFilter from '@/shared/components/ListFilter'

const ITEMS_PER_PAGE = 50

const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '-'
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export default function UnionGoldHeartFundTab() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(() => localStorage.getItem('unionGoldHeartFund_year') || currentYear.toString())
  const [hasSearched, setHasSearched] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionGoldHeartFund | null>(null)
  const [displayedData, setDisplayedData] = useState<UnionGoldHeartFund[]>([])
  const [deletingRow, setDeletingRow] = useState<UnionGoldHeartFund | null>(null)
  const [selectedRows, setSelectedRows] = useState<UnionGoldHeartFund[]>([])
  const [selectedCount, setSelectedCount] = useState(0)
  const [showBulkUpdateDialog, setShowBulkUpdateDialog] = useState(false)
  const [bulkMoney, setBulkMoney] = useState('0')
  const [bulkRemark, setBulkRemark] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const searchInProgressRef = useRef(false)
  const gridApiRef = useRef<any>(null)

  useEffect(() => {
    localStorage.setItem('unionGoldHeartFund_year', year)
  }, [year])

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: fundList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionGoldHeartFund', year, hasSearched],
    queryFn: async () => {
      const response = await getUnionGoldHeartFundApi(year)
      return response.data.data || []
    },
    enabled: hasSearched,
  })

  const columns: ColDef<UnionGoldHeartFund>[] = useMemo(() => [
    {
      headerName: t.union.common.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    {
      headerName: t.union.common.actions,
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
    { field: 'person_ID', headerName: t.union.care.columns.personId, width: 100, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'person_Name', headerName: t.union.care.columns.personName, width: 180, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'department_Current', headerName: t.union.care.columns.department, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'decided_Number', headerName: t.union.care.columns.decisionNo, width: 100, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'nation_Name', headerName: t.union.care.columns.nation, width: 100, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'male', headerName: t.union.care.columns.male, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? 'X' : '', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'female', headerName: t.union.care.columns.female, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? 'X' : '', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'birthday', headerName: t.union.care.columns.birthday, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'position_Name', headerName: t.union.care.columns.position, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'position_Union', headerName: t.union.care.columns.unionPosition, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'date_Come_In', headerName: t.union.care.columns.dateComeIn, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'signed_Contract_Date', headerName: t.union.care.columns.signedDate, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'date_Join_Union', headerName: t.union.care.columns.dateJoinUnion, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'money_Gold', headerName: t.union.care.columns.moneyAmount, width: 120, filter: true, valueFormatter: (params: any) => params.value?.toLocaleString('vi-VN') || '', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'remark', headerName: t.union.care.columns.remark, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
  ], [t])

  const selectionColumnDef = useMemo(() => (({
    width: 50,
    minWidth: 50,
    maxWidth: 50,
    pinned: 'left' as const,
    lockPosition: 'left' as const,
    cellClass: 'ag-center-aligned',
    headerClass: 'ag-center-aligned',
    resizable: false,
    suppressMovable: true,
  })), [])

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

  const handleSelectionChanged = (params: any) => {
    const selectedNodes = params.api.getSelectedNodes()
    const selectedData = selectedNodes.map((node: any) => node.data)
    setSelectedRows(selectedData)
    setSelectedCount(selectedData.length)
  }

  const bulkUpdateMutation = useMutation({
    mutationFn: async () => {
      const promises = selectedRows.map(row =>
        updateUnionGoldHeartFundApi({
          personSerialKey: row.person_ID,
          monthYear: year,
          moneyGold: Number(bulkMoney),
          remark: bulkRemark,
        })
      )
      await Promise.all(promises)
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: t.union.care.bulkUpdate.success.replace('{count}', selectedRows.length.toString()),
        variant: 'success',
      })
      setSelectedRows([])
      setBulkMoney('0')
      setBulkRemark('')
      setShowBulkUpdateDialog(false)
      gridApiRef.current?.deselectAll()
      refetch()
    },
    onError: () => {
      toast({
        title: t.union.common.error,
        description: t.union.dialog.editFailed,
        variant: 'destructive',
      })
    },
  })

  const handleExport = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : fundList
    if (dataToExport.length === 0) {
      toast({ title: t.union.common.error, description: t.union.common.noDataToExport, variant: 'destructive' })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))
      const columnsData = [
        { field: 'stt', headerName: t.union.common.stt, width: 60 },
        { field: 'person_ID', headerName: t.union.care.columns.personId.replace('\n工号', ''), width: 100 },
        { field: 'person_Name', headerName: t.union.care.columns.personName.replace('\n姓名', ''), width: 180 },
        { field: 'department_Current', headerName: t.union.care.columns.department.replace('\n单位', ''), width: 150 },
        { field: 'decided_Number', headerName: t.union.care.columns.decisionNo.replace('\n決定號', ''), width: 100 },
        { field: 'nation_Name', headerName: t.union.care.columns.nation.replace('\n民族', ''), width: 100 },
        { field: 'male', headerName: t.union.care.columns.male.replace('\n男', ''), width: 80 },
        { field: 'female', headerName: t.union.care.columns.female.replace('\n女', ''), width: 80 },
        { field: 'birthday', headerName: t.union.care.columns.birthday.replace('\n生日', ''), width: 120 },
        { field: 'position_Name', headerName: t.union.care.columns.position.replace('\n公司职务', ''), width: 120 },
        { field: 'position_Union', headerName: t.union.care.columns.unionPosition.replace('\n工团职务', ''), width: 120 },
        { field: 'date_Come_In', headerName: t.union.care.columns.dateComeIn.replace('\n入职日期', ''), width: 120 },
        { field: 'signed_Contract_Date', headerName: t.union.care.columns.signedDate.replace('\n签合同日', ''), width: 120 },
        { field: 'date_Join_Union', headerName: t.union.care.columns.dateJoinUnion.replace('\n加入團員日', ''), width: 120 },
        { field: 'money_Gold', headerName: t.union.care.columns.moneyAmount.replace('\n金额', ''), width: 120 },
        { field: 'remark', headerName: t.union.care.columns.remark.replace('\n备注', ''), width: 150 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, 'Quỹ Tấm Lòng Vàng', savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `quy_tam_long_vang_${year}_${new Date().toISOString().split('T')[0]}.xlsx`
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
          <label className="text-xs font-medium text-gray-700">{t.union.common.year}</label>
          <div className="w-24">
            <Combobox
              options={yearOptions}
              value={year}
              onValueChange={setYear}
              placeholder={t.union.common.selectYear}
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
          {selectedCount > 0 && year && (
            <Button
              onClick={() => setShowBulkUpdateDialog(true)}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
            >
              <FileText className="h-3.5 w-3.5 mr-1" />
              {t.union.care.bulkUpdate.title.replace('{count}', selectedCount.toString())}
            </Button>
          )}
          <Button
            onClick={() => setShowAddDialog(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            {t.union.common.add}
          </Button>
          <Button
            onClick={handleExport}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={fundList.length === 0 || isExporting}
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
      ) : fundList.length > 0 ? (
        <>
          <StandardDataTable
            rowData={fundList}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
            onGridReady={(params) => {
              gridApiRef.current = params.api
            }}
            onSelectionChanged={handleSelectionChanged}
            rowSelection={year ? {
              mode: 'multiRow',
              checkboxes: true,
              headerCheckbox: true,
              enableClickSelection: false,
            } : undefined}
            selectionColumnDef={year ? selectionColumnDef : undefined}
          />
          <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-green-500">
              <span className="text-xs font-bold text-gray-700">{t.union.care.situationStats.totalMoney}</span>
              <span className="text-sm font-bold text-green-600">{(displayedData.length > 0 ? displayedData : fundList).reduce((sum, item) => sum + (item.money_Gold || 0), 0).toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
              <span className="text-xs font-bold text-gray-700">{t.union.care.situationStats.total}</span>
              <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : fundList).length.toLocaleString('vi-VN')}</span>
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
      <AddUnionGoldHeartFundDialog open={showAddDialog} onOpenChange={setShowAddDialog} onSuccess={refetch} />
      <AddUnionGoldHeartFundDialog open={!!editingRow} onOpenChange={(open) => !open && setEditingRow(null)} onSuccess={refetch} editingData={editingRow} />
      <DeleteUnionGoldHeartFundDialog open={!!deletingRow} onOpenChange={(open) => !open && setDeletingRow(null)} onSuccess={refetch} data={deletingRow} />

      {showBulkUpdateDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 w-96 shadow-lg">
            <h2 className="text-sm font-bold mb-3">{t.union.care.bulkUpdate.title.replace('{count}', selectedRows.length.toString())}</h2>
            <div className="space-y-2 mb-4">
              <div>
                <label className="text-xs font-semibold block mb-1">{t.union.care.bulkUpdate.money}</label>
                <input
                  type="number"
                  value={bulkMoney}
                  onChange={(e) => setBulkMoney(e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">{t.union.care.bulkUpdate.remark}</label>
                <textarea
                  value={bulkRemark}
                  onChange={(e) => setBulkRemark(e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-xs h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowBulkUpdateDialog(false)}
                disabled={bulkUpdateMutation.isPending}
              >
                {t.union.common.cancel}
              </Button>
              <Button
                size="sm"
                onClick={() => bulkUpdateMutation.mutate()}
                disabled={bulkUpdateMutation.isPending}
                className="!bg-red-600 hover:!bg-red-700"
              >
                {bulkUpdateMutation.isPending ? t.union.care.bulkUpdate.buttonUpdating : t.union.care.bulkUpdate.buttonUpdate}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
