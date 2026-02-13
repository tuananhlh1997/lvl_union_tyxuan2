import { useState, useMemo, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Search, Loader2, Download, Printer, FileText } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { DatePicker } from '@/components/ui/date_picker'
import { useExecuteTaxRegistrationBankCard, useGenerateTaxRegistrationBankCardReport } from './hooks'
import type { TaxRegistrationBankCardItem } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import TaxRegistrationReportDialog from './TaxRegistrationReportDialog'
import { generateBankCardReport } from './wordTemplateHelper';


import dayjs from 'dayjs'

const ITEMS_PER_PAGE = 50

export default function TaxRegistrationBankCardPage() {
    const { toast } = useToast()
    const searchMutation = useExecuteTaxRegistrationBankCard()
    const reportMutation = useGenerateTaxRegistrationBankCardReport()
    const [data, setData] = useState<TaxRegistrationBankCardItem[]>([])
    const [fromDate, setFromDate] = useState<string>(new Date().toISOString().slice(0, 10))
    const [toDate, setToDate] = useState<string>(new Date().toISOString().slice(0, 10))
    const [chkDenThang, setChkDenThang] = useState(true)
    const [isExporting, setIsExporting] = useState(false)
    const [showTaxReportDialog, setShowTaxReportDialog] = useState(false)
    const [selectedRows, setSelectedRows] = useState<TaxRegistrationBankCardItem[]>([])
    const [searchCount, setSearchCount] = useState(0)
    const [gridReady, setGridReady] = useState(false)
    const gridApiRef = useRef<any>(null)
    const shouldSelectAll = useRef(false)

    useEffect(() => {
        setSelectedRows([])
        if (shouldSelectAll.current && gridReady && gridApiRef.current && data.length > 0) {
            if (!gridApiRef.current.isDestroyed?.()) {
                gridApiRef.current.selectAll()
                shouldSelectAll.current = false
            }
        }
    }, [data, gridReady])

    // Format date helper
    const formatDate = (dateString: string) => {
        if (!dateString) return ''
        const date = dayjs(dateString)
        return date.isValid() ? date.format('DD/MM/YYYY') : dateString
    }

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

    const rowSelection = useMemo(() => ({
        mode: 'multiRow' as const,
        checkboxes: true,
        headerCheckbox: true,
        enableClickSelection: false,
    }), [])

    const columns: ColDef[] = useMemo(() => [
        {
            headerName: 'STT',
            width: 60,
            pinned: 'left',
            valueGetter: (params: any) => params.node.rowIndex + 1,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
        },
        { field: 'sothe', headerName: 'Số Thẻ', width: 100, pinned: 'left', filter: true },
        { field: 'hoten', headerName: 'Họ Tên', width: 200, pinned: 'left', filter: true },
        {
            field: 'ngaysinh',
            headerName: 'Ngày Sinh',
            width: 120,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        { field: 'gioitinH_NAM', headerName: 'Nam', width: 80, filter: true, cellClass: 'text-center' },
        { field: 'gioitinH_NU', headerName: 'Nữ', width: 80, filter: true, cellClass: 'text-center' },
        { field: 'quoctich', headerName: 'Quốc Tịch', width: 120, filter: true },
        { field: 'cmnd', headerName: 'CMND', width: 150, filter: true },
        { field: 'cccd', headerName: 'CCCD', width: 150, filter: true },
        { field: 'iD_TONG', headerName: 'ID Tổng', width: 150, filter: true },
        {
            field: 'ngaycap',
            headerName: 'Ngày Cấp',
            width: 120,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        { field: 'noicap', headerName: 'Nơi Cấp', width: 200, filter: true },
        { field: 'sonhA_TT', headerName: 'Số Nhà TT', width: 150, filter: true },
        { field: 'xA_TT', headerName: 'Xã TT', width: 150, filter: true },
        { field: 'huyeN_TT', headerName: 'Huyện TT', width: 150, filter: true },
        { field: 'tinH_TT', headerName: 'Tỉnh TT', width: 150, filter: true },
        { field: 'sdt', headerName: 'SĐT', width: 120, filter: true },
        { field: 'tinH_QQ', headerName: 'Tỉnh QQ', width: 150, filter: true },
        { field: 'diachI_TT', headerName: 'Địa Chỉ TT', width: 300, filter: true },
    ], [])

    const defaultVisibleColumns = useMemo(() => {
        return columns
            .filter(col => !col.hide)
            .map(col => col.field)
            .filter((field): field is string => !!field)
    }, [columns])

    const columnVisibility = useColumnVisibility({
        defaultVisibleColumns
    })

    const handleSearch = async () => {
        if (!fromDate || !toDate) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng chọn từ ngày và đến ngày',
                variant: 'destructive',
            })
            return
        }

        try {
            const result = await searchMutation.mutateAsync({
                chkDenThang: chkDenThang,
                fromDate: fromDate,
                toDate: toDate
            })

            let finalData: TaxRegistrationBankCardItem[] = []
            if (Array.isArray(result)) {
                finalData = result
            } else if ((result as any).data && Array.isArray((result as any).data)) {
                finalData = (result as any).data
            }

            shouldSelectAll.current = true
            setGridReady(false)
            setSearchCount(c => c + 1)
            setData(finalData)
        } catch (err: any) {
            const errorMsg = err?.response?.data?.messageVi || err?.response?.data?.message || 'Có lỗi xảy ra khi tải dữ liệu'
            toast({
                title: 'Lỗi',
                description: errorMsg,
                variant: 'destructive',
            })
        }
    }

    const visibleColumns = useMemo(() => {
        return columns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))
    }, [columns, columnVisibility.visibleColumns])

    const handleExportExcel = async () => {
        if (data.length === 0) {
            toast({
                title: 'Lỗi',
                description: 'Không có dữ liệu để xuất',
                variant: 'destructive',
            })
            return
        }

        setIsExporting(true)
        try {
            const dataWithSTT = data.map((item, index) => ({
                stt: index + 1,
                ...item
            }))

            const columnsData = columns.filter(c => c.field !== undefined && c.headerName !== 'STT').map(c => ({
                field: c.field!,
                headerName: c.headerName || '',
                width: c.width || 100
            }))

            columnsData.unshift({ field: 'stt', headerName: 'STT', width: 50 })

            const savedConfig = useExcelConfigStore.getState().config
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Tax_Registration_Bank_Card', {
                ...savedConfig,
                sheetName: 'Danh sách',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `Tax_Registration_Bank_Card_${fromDate}_${toDate}_${timestamp}.xlsx`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)

            toast({
                title: 'Thành công',
                description: 'Xuất Excel thành công',
                variant: 'success',
            })
        } catch (err) {
            console.error('Export error:', err)
            toast({
                title: 'Lỗi',
                description: 'Xuất Excel thất bại',
                variant: 'destructive',
            })
        } finally {
            setIsExporting(false)
        }
    }

    const handlePrintReport = async () => {
        if (selectedRows.length === 0) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng chọn ít nhất một bản ghi để in phiếu',
                variant: 'destructive',
            })
            return
        }

        setIsExporting(true)

        try {
            const templatePath = '/templates/maunganhang.docx';

            const blob = await generateBankCardReport(templatePath, selectedRows);

            // Download
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            const timestamp = dayjs().format('DDMMYYYY_HHmmss');
            link.href = url;
            link.setAttribute('download', `BankCard_Report_${timestamp}.docx`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast({
                title: 'Thành công',
                description: 'Tạo phiếu thành công',
                variant: 'success',
            })
        } catch (err: any) {
            console.error('Print report error:', err);
            toast({
                title: 'Lỗi',
                description: err.message || 'Có lỗi xảy ra khi tạo phiếu',
                variant: 'destructive',
            })
        } finally {
            setIsExporting(false)
        }
    }

    return (
        <div className="flex flex-col h-full bg-white p-2 relative">
            <style>{TABLE_HEADER_STYLE}</style>

            <div className="flex justify-between items-center mb-1 pb-1 border-b border-gray-100 flex-none">
                <div className="flex gap-1.5 items-center relative">
                    <ColumnSelector
                        columns={columns}
                        visibleColumns={columnVisibility.visibleColumns}
                        onToggleColumn={columnVisibility.toggleColumn}
                        showSidebar={columnVisibility.showColumnSidebar}
                        sidebarRef={columnVisibility.sidebarRef}
                        buttonRef={columnVisibility.buttonRef}
                        onToggleSidebar={columnVisibility.setShowColumnSidebar}
                        disabled={data.length === 0}
                    />

                    <div className="flex gap-1.5 items-center">
                        <div className="w-36">
                            <DatePicker
                                value={fromDate}
                                onValueChange={setFromDate}
                                placeholder="Từ ngày"
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="w-36">
                            <DatePicker
                                value={toDate}
                                onValueChange={setToDate}
                                placeholder="Đến ngày"
                                className="h-8 text-xs"
                            />
                        </div>

                        <div className="flex items-center space-x-2 bg-gray-50 px-2 py-1 rounded border border-gray-200 h-8">
                            <input
                                type="checkbox"
                                id="chkDenThang"
                                checked={chkDenThang}
                                onChange={(e) => setChkDenThang(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label
                                htmlFor="chkDenThang"
                                className="text-xs font-medium text-gray-700 cursor-pointer select-none"
                            >
                                Đến tháng
                            </label>
                        </div>

                        <Button
                            onClick={handleSearch}
                            size="sm"
                            className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                            disabled={searchMutation.isPending}
                        >
                            <Search className="h-3.5 w-3.5 mr-1" />
                            {searchMutation.isPending ? 'Đang tải...' : 'Tìm kiếm'}
                        </Button>
                    </div>
                </div>

                <div className="flex gap-1.5">
                    <Button
                        onClick={handlePrintReport}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
                        disabled={selectedRows.length === 0 || reportMutation.isPending}
                    >
                        {reportMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Printer className="h-3.5 w-3.5 mr-1" />}
                        In phiếu STK
                    </Button>
                    <Button
                        onClick={() => setShowTaxReportDialog(true)}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-orange-600 hover:!bg-orange-700 !text-white"
                        disabled={selectedRows.length === 0}
                    >
                        <FileText className="h-3.5 w-3.5 mr-1" />
                        In báo cáo thuế
                    </Button>
                    <Button
                        onClick={handleExportExcel}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                        disabled={data.length === 0 || isExporting}
                    >
                        <Download className="h-3.5 w-3.5 mr-1" />
                        {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
                    </Button>
                </div>
            </div>

            {/* Loading overlay when exporting */}
            {isExporting && (
                <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
                    <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Đang xuất Excel...</span>
                    </div>
                </div>
            )}

            <div className="flex-1 min-h-0 relative flex flex-col border rounded-md overflow-hidden">
                {searchMutation.isPending && !data.length ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 z-[100]">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : null}

                <StandardDataTable
                    key={searchCount}
                    rowData={data}
                    columnDefs={visibleColumns}
                    paginationPageSize={ITEMS_PER_PAGE}
                    rowSelection={rowSelection}
                    selectionColumnDef={selectionColumnDef}
                    onGridReady={(params) => {
                        gridApiRef.current = params.api
                        setGridReady(true)
                    }}
                    onSelectionChanged={(params) => {
                        const selectedNodes = params.api.getSelectedNodes()
                        const selectedData = selectedNodes.map((node: any) => node.data).filter((d: any) => d)
                        setSelectedRows(selectedData)
                    }}
                    getRowId={(params) => `${params.data.sothe}_${params.data.hoten}`}
                />
            </div>
            <TaxRegistrationReportDialog
                open={showTaxReportDialog}
                onOpenChange={setShowTaxReportDialog}
                data={selectedRows}
            />
        </div>
    )
}
