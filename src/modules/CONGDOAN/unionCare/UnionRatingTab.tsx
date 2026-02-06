import { useState, useMemo, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Download, Loader2 } from 'lucide-react'
import { getUnionRatingApi, type UnionRating } from './api'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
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

export default function UnionRatingTab() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(() => localStorage.getItem('unionRating_year') || currentYear.toString())
  const [hasSearched, setHasSearched] = useState(false)
  const [displayedData, setDisplayedData] = useState<UnionRating[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const searchInProgressRef = useRef(false)
  const gridApiRef = useRef<any>(null)

  useEffect(() => {
    localStorage.setItem('unionRating_year', year)
  }, [year])

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: ratingList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionRating', year, hasSearched],
    queryFn: async () => {
      const response = await getUnionRatingApi(year)
      return response.data.data || []
    },
    enabled: hasSearched,
  })

  const columns: ColDef<UnionRating>[] = useMemo(() => [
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
    { field: 'person_ID', headerName: t.union.care.columns.personId, width: 100, filter: true, pinned: 'left', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'person_Name', headerName: t.union.care.columns.personName, width: 180, filter: true, pinned: 'left', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'department_Current', headerName: t.union.care.columns.department, width: 150, filter: true, pinned: 'left', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'decided_Number', headerName: t.union.care.columns.decisionNo, width: 100, filter: true, pinned: 'left', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'nation_Name', headerName: t.union.care.columns.nation, width: 100, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'male', headerName: t.union.care.columns.male, width: 80, filter: true, valueFormatter: (params) => params.value ? 'X' : '', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'female', headerName: t.union.care.columns.female, width: 80, filter: true, valueFormatter: (params) => params.value ? 'X' : '', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'birthday', headerName: t.union.care.columns.birthday, width: 120, filter: true, valueFormatter: (params) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'position_Name', headerName: t.union.care.columns.position, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'position_Union', headerName: t.union.care.columns.unionPosition, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'date_Come_In', headerName: t.union.care.columns.dateComeIn, width: 120, filter: true, valueFormatter: (params) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'signed_Contract_Date', headerName: t.union.care.columns.signedDate, width: 120, filter: true, valueFormatter: (params) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'date_Join_Union', headerName: t.union.care.columns.dateJoinUnion, width: 120, filter: true, valueFormatter: (params) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 't1', headerName: 'T1', width: 70, filter: ListFilter },
    { field: 't2', headerName: 'T2', width: 70, filter: ListFilter },
    { field: 't3', headerName: 'T3', width: 70, filter: ListFilter },
    { field: 't4', headerName: 'T4', width: 70, filter: ListFilter },
    { field: 't5', headerName: 'T5', width: 70, filter: ListFilter },
    { field: 't6', headerName: 'T6', width: 70, filter: ListFilter },
    { field: 't7', headerName: 'T7', width: 70, filter: ListFilter },
    { field: 't8', headerName: 'T8', width: 70, filter: ListFilter },
    { field: 't9', headerName: 'T9', width: 70, filter: ListFilter },
    { field: 't10', headerName: 'T10', width: 70, filter: ListFilter },
    { field: 't11', headerName: 'T11', width: 70, filter: ListFilter },
    { field: 't12', headerName: 'T12', width: 70, filter: ListFilter },
    { field: 'total_A', headerName: t.union.care.columns.totalA, width: 110, filter: ListFilter },
    { field: 'total_B', headerName: t.union.care.columns.totalB, width: 110, filter: ListFilter },
    { field: 'total_C', headerName: t.union.care.columns.totalC, width: 110, filter: ListFilter },
    { field: 'total_D', headerName: t.union.care.columns.totalD, width: 110, filter: ListFilter },
    { field: 'total_OX', headerName: t.union.care.columns.totalOX, width: 110, filter: ListFilter },
    { field: 'total_All', headerName: t.union.care.columns.totalAll, width: 110, filter: ListFilter },
    { field: 'sogiohs', headerName: t.union.care.columns.hoursMaternity, width: 110, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'songayhs', headerName: t.union.care.columns.daysMaternity, width: 110, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'soThangHS', headerName: t.union.care.columns.monthsMaternity, width: 130, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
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

  const handleExport = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : ratingList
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
        { field: 't1', headerName: 'T1', width: 70 },
        { field: 't2', headerName: 'T2', width: 70 },
        { field: 't3', headerName: 'T3', width: 70 },
        { field: 't4', headerName: 'T4', width: 70 },
        { field: 't5', headerName: 'T5', width: 70 },
        { field: 't6', headerName: 'T6', width: 70 },
        { field: 't7', headerName: 'T7', width: 70 },
        { field: 't8', headerName: 'T8', width: 70 },
        { field: 't9', headerName: 'T9', width: 70 },
        { field: 't10', headerName: 'T10', width: 70 },
        { field: 't11', headerName: 'T11', width: 70 },
        { field: 't12', headerName: 'T12', width: 70 },
        { field: 'total_A', headerName: t.union.care.columns.totalA, width: 110 },
        { field: 'total_B', headerName: t.union.care.columns.totalB, width: 110 },
        { field: 'total_C', headerName: t.union.care.columns.totalC, width: 110 },
        { field: 'total_D', headerName: t.union.care.columns.totalD, width: 110 },
        { field: 'total_OX', headerName: t.union.care.columns.totalOX, width: 110 },
        { field: 'total_All', headerName: t.union.care.columns.totalAll, width: 110 },
        { field: 'sogiohs', headerName: t.union.care.columns.hoursMaternity.replace('\n小时产假数', ''), width: 110 },
        { field: 'songayhs', headerName: t.union.care.columns.daysMaternity.replace('\n日产假数', ''), width: 110 },
        { field: 'soThangHS', headerName: t.union.care.columns.monthsMaternity.replace('\n月产假数', ''), width: 130 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, 'Bình Bầu Đoàn Viên', savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `binh_bau_doan_vien_${year}_${new Date().toISOString().split('T')[0]}.xlsx`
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
      <div className="flex flex-col h-full">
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
            <Button
              onClick={handleExport}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={ratingList.length === 0 || isExporting}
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
        ) : ratingList.length > 0 ? (
          <>
            <StandardDataTable
              rowData={ratingList}
              columnDefs={columns}
              paginationPageSize={ITEMS_PER_PAGE}
              onFilterChanged={(data) => setDisplayedData(data)}
              onGridReady={(params) => {
                gridApiRef.current = params.api
              }}
            />
            <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
                <span className="text-xs font-bold text-gray-700">{t.union.care.situationStats.total}</span>
                <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : ratingList).length.toLocaleString('vi-VN')}</span>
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
      </div>
    </>
  )
}
