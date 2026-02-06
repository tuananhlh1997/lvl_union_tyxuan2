import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import ListFilter from '@/shared/components/ListFilter'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Download, Loader2 } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { getUnionDisciplineApi, type UnionDisciplineData } from './api'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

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

export default function UnionDisciplineListPage() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useSessionStorage('unionDiscipline_year', String(currentYear))
  const [hasSearched, setHasSearched] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [displayedData, setDisplayedData] = useState<UnionDisciplineData[]>([])

  const yearOptions = Array.from({ length: 5 }, (_, i) => {
    const y = currentYear - i
    return { value: String(y), label: String(y) }
  })

  const { data: disciplineList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionDiscipline', year],
    queryFn: async () => {
      const response = await getUnionDisciplineApi(year)
      return Array.isArray(response.data.data) ? response.data.data : []
    },
    enabled: false,
  })

  const columns: ColDef<UnionDisciplineData>[] = [
    {
      headerName: t.union.discipline.columns.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    { field: 'person_ID', headerName: t.union.discipline.columns.personId, width: 100, filter: ListFilter, filterParams: { filterOptions: ['contains', 'equals'] } },
    { field: 'person_Name', headerName: t.union.discipline.columns.personName, width: 180, filter: ListFilter, filterParams: { filterOptions: ['contains', 'equals'] } },
    { field: 'factory', headerName: t.union.discipline.columns.factory, width: 100, filter: ListFilter },
    { field: 'department_ID', headerName: t.union.discipline.columns.department, width: 120, filter: ListFilter },
    { field: 'discipline_Name', headerName: t.union.discipline.columns.disciplineName, width: 250, filter: ListFilter, filterParams: { filterOptions: ['contains', 'equals'] } },
    { field: 'reason_Name', headerName: t.union.discipline.columns.reasonName, width: 150, filter: ListFilter },
    {
      field: 'discipline_Start_Date',
      headerName: t.union.discipline.columns.startDate,
      width: 120,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    {
      field: 'discipline_End_Date',
      headerName: t.union.discipline.columns.endDate,
      width: 130,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'decided_Number', headerName: t.union.discipline.columns.decisionNo, width: 140, filter: 'agSetColumnFilter', filterParams: { filterOptions: ['contains', 'equals'] } },
    {
      field: 'decided_Date',
      headerName: t.union.discipline.columns.decisionDate,
      width: 140,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
  ]

  const handleSearch = async () => {
    setHasSearched(true)
    refetch()
  }

  const handleExport = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : disciplineList
    if (dataToExport.length === 0) {
      toast({ title: t.union.common.error, description: t.union.common.noDataToExport, variant: 'destructive' })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))
      const columnsData = [
        { field: 'stt', headerName: t.union.discipline.columns.stt, width: 60 },
        { field: 'person_ID', headerName: t.union.discipline.columns.personId, width: 100 },
        { field: 'person_Name', headerName: t.union.discipline.columns.personName, width: 180 },
        { field: 'factory', headerName: t.union.discipline.columns.factory, width: 100 },
        { field: 'department_ID', headerName: t.union.discipline.columns.department, width: 120 },
        { field: 'discipline_Name', headerName: t.union.discipline.columns.disciplineName, width: 250 },
        { field: 'reason_Name', headerName: t.union.discipline.columns.reasonName, width: 150 },
        { field: 'discipline_Start_Date', headerName: t.union.discipline.columns.startDate, width: 120 },
        { field: 'discipline_End_Date', headerName: t.union.discipline.columns.endDate, width: 130 },
        { field: 'decided_Number', headerName: t.union.discipline.columns.decisionNo, width: 140 },
        { field: 'decided_Date', headerName: t.union.discipline.columns.decisionDate, width: 140 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, t.union.discipline.title, savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `KyLuat_${year}_${new Date().toISOString().split('T')[0]}.xlsx`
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
      <style>{TABLE_HEADER_STYLE}</style>
      {isExporting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{t.union.common.exporting}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <div className="w-24">
              <Combobox
                options={yearOptions}
                value={year}
                onValueChange={setYear}
                placeholder={t.union.common.selectYear}
                compact
                width="w-24"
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
              disabled={disciplineList.length === 0 || isExporting}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.union.common.exporting : t.union.common.exportExcel}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.loading}</p>
          </div>
        ) : !hasSearched ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.pleaseSearchFirst}</p>
          </div>
        ) : disciplineList.length > 0 ? (
          <StandardDataTable
            rowData={disciplineList}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.noData}</p>
          </div>
        )}
      </div>
    </>
  )
}
