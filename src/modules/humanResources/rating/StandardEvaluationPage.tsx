import { useState, useMemo } from 'react'
import type { ColDef } from 'ag-grid-community'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import { useStandardEvaluation, useTypeStandards, useExportStandardEvaluationExcel, useStandardEvaluationReport } from './standardEvaluationHooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useColumnVisibility } from '@/shared/hooks'
import { Combobox } from '@/components/ui/combobox'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { pdf } from '@react-pdf/renderer'
import { StandardEvaluationTC1Report } from './standards/StandardEvaluationTC1Report'
import { StandardEvaluationTC2Report } from './standards/StandardEvaluationTC2Report'
import { StandardEvaluationTC3Report } from './standards/StandardEvaluationTC3Report'
import { StandardEvaluationTC4Report } from './standards/StandardEvaluationTC4Report'
import { PdfPreviewDialog } from './PdfPreviewDialog'


const ITEMS_PER_PAGE = 50

export default function StandardEvaluationPage() {
  const { toast } = useToast()
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useSessionStorage('standardEvaluation_year', String(currentYear))
  const [selectedStandard, setSelectedStandard] = useSessionStorage('standardEvaluation_standard', '')
  const [searchTerm, setSearchTerm] = useSessionStorage('standardEvaluation_searchTerm', '')
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [showPdfDialog, setShowPdfDialog] = useState(false)
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false)

  const { data: typeStandards = [] } = useTypeStandards()
  const { data: evaluations = [], isLoading } = useStandardEvaluation(Number(selectedYear) || 0, selectedStandard)
  const { data: reportData = [] } = useStandardEvaluationReport(Number(selectedYear) || 0, selectedStandard)
  const { data: permissions } = useCurrentUserPermissions('NS-BB-DGTC')
  const exportMutation = useExportStandardEvaluationExcel()

  const canExport = permissions?.can_Export ?? false
  const canReport = permissions?.can_Report ?? false

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ['person_id', 'person_name', 'department_id', 'date_come_in', 'sum_rating_a', 'sum_rating_b', 'sum_rating_c', 'sum_rating_d', 'sum_rating_hs', 'sum_rating_ox']
  })

  const years = Array.from({ length: 10 }, (_, i) => currentYear - i)

  const yearOptions = years.map(year => ({
    value: String(year),
    label: String(year),
  }))

  const standardOptions = typeStandards.map(standard => {
    const labels: Record<string, string> = {
      'TC1': 'Tiêu chuẩn 1',
      'TC2': 'Tiêu chuẩn 2',
      'TC3': 'Tiêu chuẩn 3',
      'TC4': 'Tiêu chuẩn 4'
    }
    return {
      value: standard,
      label: labels[standard] || standard,
    }
  })

  const filteredData = useMemo(() => {
    return Array.isArray(evaluations) ? evaluations.filter(e =>
      e.person_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.person_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.department_id.toLowerCase().includes(searchTerm.toLowerCase())
    ) : []
  }, [evaluations, searchTerm])

  const handleExportExcel = async () => {
    try {
      await exportMutation.mutateAsync(filteredData)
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
    setShowPdfDialog(true)
    setIsGeneratingPdf(true)
    setPdfUrl(null)
    
    try {
      let doc
      if (selectedStandard === 'TC1') doc = <StandardEvaluationTC1Report data={reportData} year={Number(selectedYear)} />
      else if (selectedStandard === 'TC2') doc = <StandardEvaluationTC2Report data={reportData} year={Number(selectedYear)} />
      else if (selectedStandard === 'TC3') doc = <StandardEvaluationTC3Report data={reportData} year={Number(selectedYear)} />
      else if (selectedStandard === 'TC4') doc = <StandardEvaluationTC4Report data={reportData} year={Number(selectedYear)} />
      
      if (doc) {
        const blob = await pdf(doc).toBlob()
        const url = URL.createObjectURL(blob)
        setPdfUrl(url)
      }
    } catch (err) {
      toast({ title: 'Lỗi', description: 'Không thể tạo PDF', variant: 'destructive' })
      setShowPdfDialog(false)
    } finally {
      setIsGeneratingPdf(false)
    }
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return '-'
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
  }

  const columns: ColDef[] = useMemo(() => {
    const baseCols: ColDef[] = [
      { field: 'person_id', headerName: 'Mã NV', width: 100, pinned: 'left', filter: true },
      { field: 'person_name', headerName: 'Tên Nhân Viên', width: 180, pinned: 'left', filter: true },
      { field: 'department_id', headerName: 'Bộ Phận', width: 120, filter: true },
      { field: 'date_come_in', headerName: 'Ngày Vào', width: 110, filter: true, valueFormatter: (params) => formatDate(params.value) },
      { field: 'sum_rating_a', headerName: 'A', width: 80, filter: true },
      { field: 'sum_rating_b', headerName: 'B', width: 80, filter: true },
      { field: 'sum_rating_c', headerName: 'C', width: 80, filter: true },
      { field: 'sum_rating_d', headerName: 'D', width: 80, filter: true },
      { field: 'sum_rating_hs', headerName: 'HS', width: 80, filter: true },
      { field: 'sum_rating_ox', headerName: 'OX', width: 80, filter: true },
    ]
    return baseCols.map(col => ({
      ...col,
      hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
    }))
  }, [columnVisibility.visibleColumns])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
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
              options={standardOptions}
              value={selectedStandard}
              onValueChange={setSelectedStandard}
              placeholder="Chọn tiêu chuẩn"
            />
          </div>
          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 px-2 py-1 h-8 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
            {(selectedStandard === 'TC1' || selectedStandard === 'TC2' || selectedStandard === 'TC3' || selectedStandard === 'TC4') && reportData.length > 0 && (
              <Button
                onClick={handleShowPdf}
                size="sm"
                className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
                disabled={!canReport}
              >
                In Report
              </Button>
            )}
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
      </div>
    </>
  )
}
