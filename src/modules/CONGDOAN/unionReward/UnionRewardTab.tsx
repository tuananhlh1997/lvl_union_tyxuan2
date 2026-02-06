import { useState, useMemo, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Download, Loader2, Upload } from 'lucide-react'
import { getUnionRewardByYearsApi, type UnionReward } from './api'
import { downloadTemplate } from '@/shared/utils/templateDownload'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import BulkImportRewardDialog from './BulkImportRewardDialog'
import { useLanguage } from '@/shared/i18n/useLanguage'
import ListFilter from '@/shared/components/ListFilter'

const ITEMS_PER_PAGE = 50
const currentYear = new Date().getFullYear()

export default function UnionRewardTab() {
  const { t } = useLanguage()
  const [startYear, setStartYear] = useState(currentYear.toString())
  const [endYear, setEndYear] = useState(currentYear.toString())
  const [displayedData, setDisplayedData] = useState<UnionReward[]>([])
  const [searchTrigger, setSearchTrigger] = useState(0)
  const [searchStartYear, setSearchStartYear] = useState('')
  const [searchEndYear, setSearchEndYear] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [showImportDialog, setShowImportDialog] = useState(false)

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: rewardList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionReward', searchTrigger],
    queryFn: async () => {
      const response = await getUnionRewardByYearsApi(Number(searchStartYear), Number(searchEndYear))
      return response.data.data || []
    },
    enabled: searchTrigger > 0,
  })

  const yearColumns = useMemo(() => {
    if (searchTrigger === 0) return []
    const start = Number(searchStartYear)
    const end = Number(searchEndYear)
    const cols = []
    for (let year = start; year <= end; year++) {
      cols.push(`_${year}`)
    }
    return cols
  }, [searchStartYear, searchEndYear, searchTrigger])

  const columns: ColDef<UnionReward>[] = useMemo(() => {
    const baseCols: ColDef<UnionReward>[] = [
      {
        headerName: t.union.reward.columns.stt,
        width: 60,
        pinned: 'left',
        cellClass: 'ag-center-aligned',
        headerClass: 'ag-center-aligned',
        sortable: false,
        filter: false,
        valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
      },
      { field: 'Person_ID', headerName: t.union.reward.columns.personId, width: 100, filter: true },
      { field: 'Person_Name', headerName: t.union.reward.columns.personName, width: 150, filter: true },
      { field: 'Department_Current', headerName: t.union.reward.columns.department, width: 120, filter: true },
      { field: 'Position_Name', headerName: t.union.reward.columns.position, width: 120, filter: true },
      { field: 'Position_Union', headerName: t.union.reward.columns.unionPosition, width: 120, filter: true },
    ]

    yearColumns.forEach(year => {
      baseCols.push({
        field: year,
        headerName: year.replace('_', ''),
        width: 90,
        filter: ListFilter,
      })
    })

    return baseCols
  }, [yearColumns, t])

  const handleSearch = () => {
    if (Number(startYear) > Number(endYear)) {
      toast({
        title: t.union.common.error,
        description: t.union.reward.messages.startYearGreaterThanEnd,
        variant: 'destructive',
      })
      return
    }
    setSearchStartYear(startYear)
    setSearchEndYear(endYear)
    setSearchTrigger(prev => prev + 1)
  }

  const handleExportExcel = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : rewardList
    if (dataToExport.length === 0) {
      toast({
        title: t.union.common.error,
        description: t.union.reward.messages.noDataToExport,
        variant: 'destructive',
      })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const columnsData = [
        { field: 'stt', headerName: 'STT', width: 60 },
        ...columns
          .filter(col => col.field && col.field !== 'STT')
          .map(col => ({
            field: col.field,
            headerName: col.headerName || col.field,
            width: col.width || 100,
          }))
      ]

      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))
      const buffer = await exportToExcel(dataWithSTT, columnsData, 'Khen Thưởng', useExcelConfigStore.getState().config || undefined)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `KhenThuong_${searchStartYear}_${searchEndYear}_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast({
        title: t.union.common.success,
        description: t.union.common.exportSuccess,
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: t.union.common.error,
        description: t.union.common.exportFailed,
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleDownloadTemplate = () => {
    downloadTemplate('unionReward')
  }

  useEffect(() => {
    setDisplayedData([])
  }, [startYear, endYear])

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
            <label className="text-xs font-medium text-gray-700">{t.union.reward.labels.fromYear}:</label>
            <div className="w-24">
              <Combobox
                options={yearOptions}
                value={startYear}
                onValueChange={setStartYear}
                placeholder={t.union.reward.labels.selectYear}
                compact
                width="w-full"
              />
            </div>
            <label className="text-xs font-medium text-gray-700">{t.union.reward.labels.toYear}:</label>
            <div className="w-24">
              <Combobox
                options={yearOptions}
                value={endYear}
                onValueChange={setEndYear}
                placeholder={t.union.reward.labels.selectYear}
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
              {isLoading ? t.union.common.loading : t.union.common.searchButton}
            </Button>
          </div>
          <div className="flex gap-1.5">
            <Button
              onClick={handleDownloadTemplate}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {t.union.reward.buttons.downloadTemplate}
            </Button>
            <Button
              onClick={() => setShowImportDialog(true)}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
            >
              <Upload className="h-3.5 w-3.5 mr-1" />
              {t.union.reward.buttons.importExcel}
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={rewardList.length === 0 || isExporting}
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
        ) : searchTrigger === 0 ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.union.reward.messages.pleaseSelectYearSearch}</p>
            </div>
          </div>
        ) : rewardList.length > 0 ? (
          <>
            <StandardDataTable
              rowData={rewardList}
              columnDefs={columns}
              paginationPageSize={ITEMS_PER_PAGE}
              onFilterChanged={(data) => setDisplayedData(data)}
            />
            <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
                <span className="text-xs font-bold text-gray-700">{t.union.common.total}</span>
                <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : rewardList).length.toLocaleString('vi-VN')}</span>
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
      <BulkImportRewardDialog
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        onSuccess={refetch}
        year={searchStartYear}
      />
    </>
  )
}
