import { useState, useMemo, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Search, Loader2, Download, Upload, Plus } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { DatePicker } from '@/components/ui/date_picker'
import { useExecuteMagneticCardRequest } from './hooks'
import type { MagneticCardRequestItem } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import MagneticCardReportDialog from './MagneticCardReportDialog'

const ITEMS_PER_PAGE = 50

export default function MagneticCardRequestPage() {
    const { toast } = useToast()
    const searchMutation = useExecuteMagneticCardRequest()
    const [data, setData] = useState<MagneticCardRequestItem[]>([])
    const [fromDate, setFromDate] = useState<string>(new Date().toISOString().slice(0, 10))
    const [toDate, setToDate] = useState<string>(new Date().toISOString().slice(0, 10))
    const [isViewList, setIsViewList] = useState(false)
    const [isExporting, setIsExporting] = useState(false)
    const [showReportDialog, setShowReportDialog] = useState(false)
    const [selectedRows, setSelectedRows] = useState<MagneticCardRequestItem[]>([])
    const gridApiRef = useRef<any>(null)

    // Format date helper
    const formatDate = (dateString: string) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return dateString
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
    }

    const columns: ColDef[] = useMemo(() => [
        {
            headerName: 'STT',
            width: 60,
            pinned: 'left',
            valueGetter: (params: any) => params.node.rowIndex + 1,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
        },
        { field: 'mA_ISO', headerName: 'Mã ISO', width: 150, pinned: 'left', filter: true },
        { field: 'sothE_YEUCAU', headerName: 'Số Thẻ Yêu Cầu', width: 140, pinned: 'left', filter: true },
        { field: 'hoteN_YEUCAU', headerName: 'Họ Tên Yêu Cầu', width: 200, pinned: 'left', filter: true },
        { field: 'donvI_YEUCAU', headerName: 'Đơn Vị Yêu Cầu', width: 200, filter: true },
        { field: 'mA_DONVI', headerName: 'Mã Đơn Vị', width: 120, filter: true },
        { field: 'lydo', headerName: 'Lý Do', width: 200, filter: true },
        {
            field: 'ngaY_MATTHE',
            headerName: 'Ngày Mất Thẻ',
            width: 140,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            field: 'ngaY_HOANTHANH',
            headerName: 'Ngày Hoàn Thành',
            width: 150,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            field: 'ngaytao',
            headerName: 'Ngày Tạo',
            width: 150,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        { field: 'teN_CHUQUAN', headerName: 'Tên Chủ Quản', width: 180, filter: true, hide: true },
        { field: 'chukY_CHUQUAN', headerName: 'Chữ Ký Chủ Quản', width: 150, filter: true, hide: true },
        { field: 'teN_CANBO', headerName: 'Tên Cán Bộ', width: 180, filter: true, hide: true },
        { field: 'chukY_CANBO', headerName: 'Chữ Ký Cán Bộ', width: 150, filter: true, hide: true },
        { field: 'teN_NGUOITAO', headerName: 'Tên Người Tạo', width: 180, filter: true, hide: true },
        { field: 'chukY_NGUOITAO', headerName: 'Chữ Ký Người Tạo', width: 150, filter: true, hide: true },
        { field: 'ghichu', headerName: 'Ghi Chú', width: 200, filter: true },
        { field: 'iso', headerName: 'ISO', width: 120, filter: true, hide: true },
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
                from_date: fromDate,
                to_date: toDate,
                isViewList: isViewList
            })

            let finalData: MagneticCardRequestItem[] = []
            if (Array.isArray(result)) {
                finalData = result
            } else if ((result as any).data && Array.isArray((result as any).data)) {
                finalData = (result as any).data
            }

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
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Magnetic_Card_Requests', {
                ...savedConfig,
                sheetName: 'Danh sách yêu cầu thẻ từ',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `Yeu_Cau_The_Tu_${fromDate}_${toDate}_${timestamp}.xlsx`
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
                                id="isViewList"
                                checked={isViewList}
                                onChange={(e) => setIsViewList(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label
                                htmlFor="isViewList"
                                className="text-xs font-medium text-gray-700 cursor-pointer select-none"
                            >
                                Xem theo danh sách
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
                        onClick={() => setShowReportDialog(true)}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
                        disabled={data.length === 0}
                    >
                        <Search className="h-3.5 w-3.5 mr-1" />
                        Xem báo cáo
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
                    rowData={data}
                    columnDefs={visibleColumns}
                    paginationPageSize={ITEMS_PER_PAGE}
                    onGridReady={(params) => {
                        gridApiRef.current = params.api
                    }}
                    onSelectionChanged={(params) => {
                        const selectedNodes = params.api.getSelectedNodes()
                        const selectedData = selectedNodes.map((node: any) => node.data).filter((d: any) => d)
                        setSelectedRows(selectedData)
                    }}
                    getRowId={(params) => `${params.data.mA_ISO}_${params.data.sothE_YEUCAU}`} // Assuming unique key
                />
            </div>

            {/* Report Dialog */}
            <MagneticCardReportDialog
                open={showReportDialog}
                onOpenChange={setShowReportDialog}
                data={data}
                fromDate={fromDate}
                toDate={toDate}
            />
        </div>
    )
}
