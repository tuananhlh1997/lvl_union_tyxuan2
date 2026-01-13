import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useState, useMemo, useEffect } from 'react'
import { useEndYearRating, useTypeRatings, useFactories, useExportEndYearRatingExcel, useEndYearRatingReport, useEndYearRatingDetailReport } from './endYearRatingHooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { Combobox } from '@/components/ui/combobox'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { pdf } from '@react-pdf/renderer'
import { EndYearRatingReport } from './EndYearRatingReport'
import EndYearRatingDetailReport from './EndYearRatingDetailReport'
import { PdfPreviewDialog } from '../PdfPreviewDialog'
import { StandardDataTable, ColumnSelector, TABLE_HEADER_STYLE } from '@/shared/components'
import { useColumnVisibility } from '@/shared/hooks'
import type { ColDef } from 'ag-grid-community'

const ITEMS_PER_PAGE = 50

export default function EndYearRatingPage() {
  const { toast } = useToast()
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useSessionStorage('endYearRating_year', String(currentYear))
  const [selectedRating, setSelectedRating] = useSessionStorage('endYearRating_rating', '')
  const [selectedFactory, setSelectedFactory] = useSessionStorage('endYearRating_factory', '')
  const [searchTerm, setSearchTerm] = useSessionStorage('endYearRating_searchTerm', '')
  const [appliedRating, setAppliedRating] = useSessionStorage('endYearRating_type', '')
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [showPdfDialog, setShowPdfDialog] = useState(false)
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false)
  const [isDetailReport, setIsDetailReport] = useState(false)
  const [showReportDialog, setShowReportDialog] = useState(false)
  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ['sothe', 'hoten', 'donvi', 'ngayvao', 'ngaykyhd', 'chucvu', 'sothanG_LAMVIEC', 'sothanG_BB', 'bb', 'bB_A', 'bB_B', 'bB_C', 'bB_D', 'bB_OX', 'bB_HS', 'ro', 'o', 'pt', 'nO2', 'th', 'om', 'co', 'p', 'kt', 'r1', 'nO1', 'khh', 'qs', 'ts', 'tnld', 'dq', 'ds', 'st', 'pd']
  })

  const { data: typeRatings = [] } = useTypeRatings()
  const { data: factories = [] } = useFactories()
  const { data: ratings = [], isLoading } = useEndYearRating(Number(selectedYear) || 0, appliedRating)
  const { data: permissions } = useCurrentUserPermissions('NS-BB-BBCN')
  const exportMutation = useExportEndYearRatingExcel()
  const { data: reportData = [] } = useEndYearRatingReport(Number(selectedYear) || 0, appliedRating, selectedFactory, showPdfDialog && !isDetailReport)
  const { data: detailReportData = [] } = useEndYearRatingDetailReport(Number(selectedYear) || 0, appliedRating, selectedFactory, showPdfDialog && isDetailReport)

  const canExport = permissions?.can_Export ?? false
  const canReport = permissions?.can_Report ?? false

  const years = Array.from({ length: 10 }, (_, i) => currentYear - i)

  const yearOptions = years.map(year => ({
    value: String(year),
    label: String(year),
  }))

  const ratingOptions = typeRatings.map((rating: string) => ({
    value: rating,
    label: rating,
  }))

  const factoryOptions = factories.map((factory: string) => ({
    value: factory,
    label: factory,
  }))

  const filteredData = useMemo(() => {
    let result = Array.isArray(ratings) ? ratings : []

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      result = result.filter((e: any) =>
        e.sothe?.toLowerCase().includes(term) ||
        e.hoten?.toLowerCase().includes(term) ||
        e.donvi?.toLowerCase().includes(term)
      )
    }

    return result
  }, [ratings, searchTerm])

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    const d = new Date(dateString)
    const year = d.getFullYear()
    if (year === 1) return ''
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${year}`
  }

  const formatNumber = (val: string) => {
    if (!val) return val
    const num = parseFloat(val)
    if (isNaN(num)) return val
    return num === Math.floor(num) ? String(Math.floor(num)) : String(num)
  }

  const handleSearch = () => {
    setAppliedRating(selectedRating)
  }

  const handleExportExcel = async () => {
    try {
      const dataToExport = filteredData.map((item: any) => {
        const ngaykyhd = item.ngaykyhd ? (() => {
          const d = new Date(item.ngaykyhd)
          return d.getFullYear() === 1 ? null : item.ngaykyhd
        })() : null
        
        return {
          ...item,
          ngaykyhd
        }
      })
      await exportMutation.mutateAsync(dataToExport)
      toast({
        title: 'Thành công',
        description: 'Xuất Excel thành công',
        variant: 'success',
      })
    } catch (err) {
      toast({
        title: 'Lỗi',
        description: 'Xuất Excel thất bại',
        variant: 'destructive',
      })
    }
  }


  const handleShowPdf = async () => {
    if (!selectedFactory) {
      toast({ title: 'Lỗi', description: 'Vui lòng chọn xưởng', variant: 'destructive' })
      return
    }
    setShowPdfDialog(true)
    setIsGeneratingPdf(true)
    setPdfUrl(null)
  }

  useEffect(() => {
    if (!showPdfDialog || !isGeneratingPdf) return
    
    const hasData = isDetailReport ? detailReportData.length > 0 : reportData.length > 0
    if (!hasData) return
    
    const generatePdf = async () => {
      try {
        let blob
        if (isDetailReport) {
          blob = await pdf(<EndYearRatingDetailReport data={detailReportData} year={Number(selectedYear)} />).toBlob()
        } else {
          blob = await pdf(<EndYearRatingReport data={reportData} year={Number(selectedYear)} factory={selectedFactory} />).toBlob()
        }
        const url = URL.createObjectURL(blob)
        setPdfUrl(url)
      } catch (err) {
        toast({ title: 'Lỗi', description: 'Không thể tạo PDF', variant: 'destructive' })
        setShowPdfDialog(false)
      } finally {
        setIsGeneratingPdf(false)
      }
    }
    generatePdf()
  }, [detailReportData, reportData, showPdfDialog, isGeneratingPdf, isDetailReport, selectedYear, selectedFactory])

  const columns: ColDef[] = useMemo(() => {
    const baseCols: ColDef[] = [
      { field: 'sothe', headerName: 'Số thẻ', width: 100, pinned: 'left', cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', filter: true },
      { field: 'hoten', headerName: 'Họ tên', width: 180, pinned: 'left', filter: true },
      { field: 'donvi', headerName: 'Đơn vị', width: 120, pinned: 'left', filter: true },
      { field: 'ngayvao', headerName: 'Ngày vào', width: 100, pinned: 'left', cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatDate(params.value) },
      { field: 'ngaykyhd', headerName: 'Ngày ký HĐ', width: 100, pinned: 'left', cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatDate(params.value) },
      { field: 'chucvu', headerName: 'Chức vụ', width: 100, pinned: 'left', cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', filter: true },
      { field: 'sothanG_LAMVIEC', headerName: 'Tháng LV', width: 100, pinned: 'left', cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'sothanG_BB', headerName: 'Tháng BB', width: 100, pinned: 'left', cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'bb', headerName: 'Xếp loại', width: 100, pinned: 'left', cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', filter: true },
      { field: 'bB_A', headerName: 'A', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'bB_B', headerName: 'B', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'bB_C', headerName: 'C', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'bB_D', headerName: 'D', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'bB_OX', headerName: 'OX', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'bB_HS', headerName: 'HS', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'ro', headerName: 'RO', width: 50, cellClass: 'ag-center-aligned text-red-600 font-bold', headerClass: 'ag-center-aligned text-red-600', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'o', headerName: 'O', width: 50, cellClass: 'ag-center-aligned text-red-600 font-bold', headerClass: 'ag-center-aligned text-red-600', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'pt', headerName: 'PT', width: 50, cellClass: 'ag-center-aligned text-red-600 font-bold', headerClass: 'ag-center-aligned text-red-600' },
      { field: 'nO2', headerName: 'NO2', width: 50, cellClass: 'ag-center-aligned text-red-600 font-bold', headerClass: 'ag-center-aligned text-red-600' },
      { field: 'th', headerName: 'TH', width: 50, cellClass: 'ag-center-aligned text-red-600 font-bold', headerClass: 'ag-center-aligned text-red-600' },
      { field: 'om', headerName: 'OM', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'co', headerName: 'CO', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'p', headerName: 'P', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'kt', headerName: 'KT', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'r1', headerName: 'R1', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'nO1', headerName: 'NO1', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'khh', headerName: 'KHH', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'qs', headerName: 'QS', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned' },
      { field: 'ts', headerName: 'TS', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'tnld', headerName: 'TNLD', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned' },
      { field: 'dq', headerName: 'DQ', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'ds', headerName: 'DS', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'st', headerName: 'ST', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatNumber(params.value) },
      { field: 'pd', headerName: 'PD', width: 50, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned' },
    ]
    return baseCols.map(col => ({
      ...col,
      hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
    }))
  }, [columnVisibility.visibleColumns])

  return (
    <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex justify-between items-center mb-1 pb-1 gap-2">
        <div className="flex gap-2 items-center relative">
          <ColumnSelector
            columns={columns}
            visibleColumns={columnVisibility.visibleColumns}
            onToggleColumn={columnVisibility.toggleColumn}
            showSidebar={columnVisibility.showColumnSidebar}
            sidebarRef={columnVisibility.sidebarRef}
            buttonRef={columnVisibility.buttonRef}
            onToggleSidebar={columnVisibility.setShowColumnSidebar}
            disabled={filteredData.length === 0}
          />
          <Combobox
            compact
            options={yearOptions}
            value={selectedYear}
            onValueChange={setSelectedYear}
            placeholder="Chọn năm"
          />
          <Combobox
            compact
            options={ratingOptions}
            value={selectedRating}
            onValueChange={setSelectedRating}
            placeholder="Chọn loại bình bầu"
          />
          <Button
            onClick={handleSearch}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            Tìm
          </Button>
          <Button
            onClick={() => setShowReportDialog(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
            disabled={!canReport}
          >
            In Report
          </Button>
        </div>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64 px-2 py-1 h-8 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
          />
          <Button
            onClick={handleExportExcel}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={!canExport || filteredData.length === 0 || exportMutation.isPending}
          >
            {exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Đang tải...</p>
          </div>
        </div>
      ) : (
        <StandardDataTable
          rowData={filteredData}
          columnDefs={columns}
          paginationPageSize={ITEMS_PER_PAGE}
        />
      )}

      <PdfPreviewDialog
        open={showPdfDialog}
        onOpenChange={setShowPdfDialog}
        pdfUrl={pdfUrl}
        isLoading={isGeneratingPdf}
      />

      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-base">In Report Bình Bầu Cuối Năm</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-700">Xưởng</label>
              <Combobox
                compact
                options={factoryOptions}
                value={selectedFactory}
                onValueChange={setSelectedFactory}
                placeholder="Chọn xưởng"
              />
            </div>
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded border border-gray-200">
              <input
                type="checkbox"
                id="detailReport"
                checked={isDetailReport}
                onChange={(e) => setIsDetailReport(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
              />
              <label htmlFor="detailReport" className="text-xs font-medium text-gray-700 cursor-pointer select-none">
                Hiển thị chi tiết
              </label>
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <Button
                onClick={() => setShowReportDialog(false)}
                size="sm"
                variant="outline"
                className="!px-3 !py-1.5 !h-8 !text-xs"
              >
                Hủy
              </Button>
              <Button
                onClick={() => {
                  handleShowPdf()
                  setShowReportDialog(false)
                }}
                size="sm"
                className="!px-3 !py-1.5 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
                disabled={!selectedYear || !selectedRating || !selectedFactory}
              >
                In Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
