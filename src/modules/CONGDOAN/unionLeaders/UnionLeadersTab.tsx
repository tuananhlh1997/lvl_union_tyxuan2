import { useState, useMemo, useRef } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { StandardDataTable } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import ListFilter from '@/shared/components/ListFilter'
import { getUnionLeadersApi, type UnionLeader } from './api'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

const ITEMS_PER_PAGE = 50
const currentYear = new Date().getFullYear()

export default function UnionLeadersTab() {
  const { t } = useLanguage()
  const [displayedData, setDisplayedData] = useState<UnionLeader[]>([])
  const [fromYear, setFromYear] = useState(currentYear - 1)
  const [toYear, setToYear] = useState(currentYear)
  const [searchTrigger, setSearchTrigger] = useState(0)
  const [searchFromYear, setSearchFromYear] = useState(0)
  const [searchToYear, setSearchToYear] = useState(0)
  const [isExporting, setIsExporting] = useState(false)
  const gridApiRef = useRef<any>(null)

  const { data: leadersList = [], isLoading } = useQuery({
    queryKey: ['unionLeaders', searchTrigger],
    queryFn: async () => {
      const response = await getUnionLeadersApi(searchFromYear, searchToYear)
      return response.data.data || []
    },
    enabled: searchTrigger > 0,
  })

  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
  }

  const columns: ColDef<UnionLeader>[] = useMemo(() => [
    {
      headerName: t.union.leaders.columns.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    { field: 'person_ID', headerName: t.union.leaders.columns.personId, width: 100, filter: 'agTextColumnFilter' },
    { field: 'person_Name', headerName: t.union.leaders.columns.personName, width: 150, filter: 'agTextColumnFilter' },
    { field: 'department_Current', headerName: t.union.leaders.columns.department, width: 120, filter: true },
    { field: 'nation_Name', headerName: t.union.leaders.columns.nation, width: 100, filter: ListFilter },
    { field: 'birthday', headerName: t.union.leaders.columns.birthday, width: 120, filter: 'agTextColumnFilter', valueFormatter: (params: any) => formatDate(params.value) },
    { field: 'male', headerName: t.union.leaders.columns.male, width: 75, filter: ListFilter },
    { field: 'female', headerName: t.union.leaders.columns.female, width: 70, filter: ListFilter },
    { field: 'home_Address', headerName: t.union.leaders.columns.address, width: 200, filter: 'agTextColumnFilter' },
    { field: 'position_Name', headerName: t.union.leaders.columns.position, width: 120, filter: ListFilter },
    { field: 'position_Union', headerName: t.union.leaders.columns.unionPosition, width: 125, filter: ListFilter },
    { field: 'appoiment_Date', headerName: t.union.leaders.columns.appointmentDate, width: 130, filter: 'agTextColumnFilter', valueFormatter: (params: any) => formatDate(params.value) },
    { field: 'education', headerName: t.union.leaders.columns.education, width: 100, filter: ListFilter },
    { field: 'specialize', headerName: t.union.leaders.columns.specialize, width: 120, filter: ListFilter },
    { field: 'political_Level', headerName: t.union.leaders.columns.politicalLevel, width: 110, filter: ListFilter },
    { field: 'date_Come_In', headerName: t.union.leaders.columns.dateComeIn, width: 140, filter: 'agTextColumnFilter', valueFormatter: (params: any) => formatDate(params.value) },
    { field: 'date_Join_Union', headerName: t.union.leaders.columns.dateJoinUnion, width: 130, filter: 'agTextColumnFilter', valueFormatter: (params: any) => formatDate(params.value) },
    { field: 'sdt', headerName: t.union.leaders.columns.phone, width: 120, filter: 'agTextColumnFilter' },
    { field: 'remark', headerName: t.union.leaders.columns.remark, width: 150, filter: ListFilter },
  ], [t])

  const handleSearch = () => {
    if (fromYear > toYear) {
      toast({
        title: t.union.common.error,
        description: 'Năm bắt đầu không được lớn hơn năm kết thúc',
        variant: 'destructive',
      })
      return
    }
    setSearchFromYear(fromYear)
    setSearchToYear(toYear)
    setSearchTrigger(prev => prev + 1)
  }

  const exportMutation = useMutation({
    mutationFn: async () => {
      setIsExporting(true)
      try {
        const dataToExport = displayedData.length > 0 ? displayedData : leadersList
        const dataWithSTT = dataToExport.map((item, index) => ({
          ...item,
          STT: index + 1,
        }))
        const columnsData = [
          { field: 'STT', headerName: t.union.leaders.columns.stt, width: 60 },
          ...columns
            .filter(col => col.field)
            .map(col => ({
              field: col.field,
              headerName: col.headerName || col.field,
              width: col.width || 100,
            }))
        ]
        const savedConfig = useExcelConfigStore.getState().config || undefined
        const buffer = await exportToExcel(dataWithSTT, columnsData, t.union.leaders.title, savedConfig)
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `DanhSachLanhDao_${new Date().toISOString().split('T')[0]}.xlsx`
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
          <label className="text-xs font-medium text-gray-700">{t.union.leaders.labels.fromYear}</label>
          <input
            type="number"
            value={fromYear}
            onChange={(e) => setFromYear(Number(e.target.value))}
            className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 w-20"
          />
          <label className="text-xs font-medium text-gray-700">{t.union.leaders.labels.toYear}</label>
          <input
            type="number"
            value={toYear}
            onChange={(e) => setToYear(Number(e.target.value))}
            className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 w-20"
          />
          <Button
            onClick={handleSearch}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
            disabled={isLoading}
          >
            {isLoading ? t.union.common.loading : t.union.common.search}
          </Button>
        </div>
        <Button
          onClick={() => exportMutation.mutate()}
          size="sm"
          className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
          disabled={leadersList.length === 0 || isExporting}
        >
          <Download className="h-3.5 w-3.5 mr-1" />
          {isExporting ? t.union.common.exporting : t.union.common.exportExcel}
        </Button>
      </div>

      {isExporting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{t.union.common.exporting}</span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.loading}</p>
          </div>
        </div>
      ) : searchTrigger === 0 ? (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.pleaseSearchFirst}</p>
          </div>
        </div>
      ) : leadersList.length > 0 ? (
        <>
          <StandardDataTable
            rowData={leadersList}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
            onGridReady={(params) => {
              gridApiRef.current = params.api
            }}
          />
          <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
              <span className="text-xs font-bold text-gray-700">{t.union.leaders.stats.totalMale}</span>
              <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : leadersList).filter(item => item.male === 'X').length.toLocaleString('vi-VN')}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-pink-500">
              <span className="text-xs font-bold text-gray-700">{t.union.leaders.stats.totalFemale}</span>
              <span className="text-sm font-bold text-pink-600">{(displayedData.length > 0 ? displayedData : leadersList).filter(item => item.female === 'X').length.toLocaleString('vi-VN')}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-green-500">
              <span className="text-xs font-bold text-gray-700">{t.union.leaders.stats.total}</span>
              <span className="text-sm font-bold text-green-600">{(displayedData.length > 0 ? displayedData : leadersList).length.toLocaleString('vi-VN')}</span>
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
  )
}
