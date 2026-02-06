import { useState, useMemo, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Download, Loader2, FileDown, Eye, Upload } from 'lucide-react'
import { getUnionActivitiesApi, downloadUnionActivityFile, getFileBlob, type UnionActivity } from './api'
import PDFPreview from './PDFPreview'
import UploadActivityDialog from './UploadActivityDialog'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

const ITEMS_PER_PAGE = 50

export default function UnionActivitiesTab() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(() => localStorage.getItem('unionActivities_year') || currentYear.toString())
  const [hasSearched, setHasSearched] = useState(false)
  const [displayedData, setDisplayedData] = useState<UnionActivity[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const [isDownloading, setIsDownloading] = useState<string | null>(null)
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null)
  const [previewFileName, setPreviewFileName] = useState<string>('')
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const searchInProgressRef = useRef(false)

  useEffect(() => {
    localStorage.setItem('unionActivities_year', year)
  }, [year])

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: activities = [], isLoading, refetch } = useQuery({
    queryKey: ['unionActivities', year, hasSearched],
    queryFn: async () => {
      const response = await getUnionActivitiesApi(year)
      return response.data.data || []
    },
    enabled: hasSearched,
  })

  const columns: ColDef<UnionActivity>[] = useMemo(() => [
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
      width: 120,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => handlePreviewFile(params.data.file_Name, params.data.file_Content)}
            disabled={!params.data.file_Content || !params.data.file_Name?.toLowerCase().endsWith('.pdf')}
            className="p-1 rounded hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title={t.union.common.preview}
          >
            <Eye className={`w-4 h-4 ${!params.data.file_Content || !params.data.file_Name?.toLowerCase().endsWith('.pdf') ? 'text-gray-400' : 'text-green-600'}`} />
          </button>
          <button
            onClick={() => handleDownloadFile(params.data.month_Year, params.data.file_Name, params.data.file_Content)}
            disabled={isDownloading === params.data.month_Year || !params.data.file_Content}
            className="p-1 rounded hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title={t.union.common.download}
          >
            <FileDown className={`w-4 h-4 ${!params.data.file_Content ? 'text-gray-400' : 'text-blue-600'}`} />
          </button>
        </div>
      )
    },
    { field: 'month_Year', headerName: t.union.activities.columns.monthYear, width: 120, filter: true },
    { field: 'file_Name', headerName: t.union.activities.columns.fileName, width: 250, filter: true },
    { field: 'remark', headerName: t.union.activities.columns.remark, width: 150, filter: true },
    {
      field: 'create_Date',
      headerName: t.union.activities.columns.createDate,
      width: 150,
      filter: true,
      valueFormatter: (params: any) => {
        if (!params.value) return '-'
        const date = new Date(params.value)
        return date.toLocaleDateString('vi-VN')
      }
    },
  ], [isDownloading, t])

  const handleSearch = () => {
    if (searchInProgressRef.current) return
    searchInProgressRef.current = true
    setHasSearched(true)
    setTimeout(() => refetch(), 0)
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

  const handlePreviewFile = (fileName: string, fileContent: string | ArrayBuffer) => {
    try {
      const blob = getFileBlob(fileContent)
      setPreviewBlob(blob)
      setPreviewFileName(fileName)
    } catch (error) {
      toast({
        title: t.union.common.error,
        description: t.union.common.previewFailed,
        variant: 'destructive',
      })
    }
  }

  const handleDownloadFile = (monthYear: string, fileName: string, fileContent: string | ArrayBuffer) => {
    setIsDownloading(monthYear)
    try {
      downloadUnionActivityFile(monthYear, fileName, fileContent)
    } catch (error) {
      toast({
        title: t.union.common.error,
        description: t.union.common.downloadFailed,
        variant: 'destructive',
      })
    } finally {
      setIsDownloading(null)
    }
  }

  const handleExport = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : activities
    if (dataToExport.length === 0) {
      toast({
        title: t.union.common.error,
        description: t.union.common.noDataToExport,
        variant: 'destructive',
      })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))
      const columnsData = [
        { field: 'stt', headerName: t.union.common.stt, width: 60 },
        { field: 'month_Year', headerName: t.union.activities.columns.monthYear, width: 120 },
        { field: 'file_Name', headerName: t.union.activities.columns.fileName, width: 250 },
        { field: 'remark', headerName: t.union.activities.columns.remark, width: 150 },
        { field: 'create_Date', headerName: t.union.activities.columns.createDate, width: 150 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, 'Báo Cáo Hoạt Động Đoàn', savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `BaoCaoHoatDongDoan_${new Date().toISOString().split('T')[0]}.xlsx`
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

  return (
    <>
      <style>
        {TABLE_HEADER_STYLE}
      </style>
      {previewBlob && (
        <PDFPreview
          blob={previewBlob}
          fileName={previewFileName}
          onClose={() => {
            setPreviewBlob(null)
            setPreviewFileName('')
          }}
        />
      )}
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
          <Button
            onClick={() => setShowUploadDialog(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            <Upload className="h-3.5 w-3.5 mr-1" />
            {t.union.activities.buttons.uploadFile}
          </Button>
          <Button
            onClick={handleExport}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={activities.length === 0 || isExporting}
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            {isExporting ? t.union.common.exporting : t.union.activities.buttons.exportExcel}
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
      ) : activities.length > 0 ? (
        <>
          <StandardDataTable
            rowData={activities}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onFilterChanged={(data) => setDisplayedData(data)}
          />
          <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
              <span className="text-xs font-bold text-gray-700">{t.union.common.total}</span>
              <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : activities).length.toLocaleString('vi-VN')}</span>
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
      <UploadActivityDialog
        open={showUploadDialog}
        onOpenChange={setShowUploadDialog}
        onSuccess={refetch}
      />
    </>
  )
}