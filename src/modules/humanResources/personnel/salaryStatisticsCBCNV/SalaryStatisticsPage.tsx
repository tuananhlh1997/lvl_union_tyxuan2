import { useState, useMemo, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Search, Loader2, Download } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { MonthPicker } from '@/components/ui/month_picker'
import { useGetSalaryStatisticsList } from './hooks'
import type { SalaryStatisticsItem } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import CreateSalaryStatisticsDialog from './CreateSalaryStatisticsDialog'
import { Plus } from 'lucide-react'

const ITEMS_PER_PAGE = 50

export default function SalaryStatisticsPage() {
    const { toast } = useToast()
    const searchMutation = useGetSalaryStatisticsList()

    // Default to current month
    const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7))
    const [isNV, setIsNV] = useState<boolean>(true)
    const [data, setData] = useState<SalaryStatisticsItem[]>([])
    const [isExporting, setIsExporting] = useState(false)
    const [showCreateDialog, setShowCreateDialog] = useState(false)
    const gridApiRef = useRef<any>(null)

    // Helper to format date if needed for display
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
        { field: 'sothe', headerName: 'Số Thẻ', width: 100, pinned: 'left', filter: true },
        { field: 'hoten', headerName: 'Họ Tên', width: 200, pinned: 'left', filter: true },
        {
            field: 'ngayvao',
            headerName: 'Ngày Vào',
            width: 120,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        { field: 'donvi', headerName: 'Đơn Vị', width: 150, filter: true },
        { field: 'trinhdo', headerName: 'Trình Độ', width: 120, filter: true },
        { field: 'chuyenmon', headerName: 'Chuyên Môn', width: 150, filter: true },
        { field: 'bangtotnghiep', headerName: 'Bằng Tốt Nghiệp', width: 150, filter: true },
        { field: 'ngoaingu', headerName: 'Ngoại Ngữ', width: 120, filter: true },
        { field: 'phanloailuong', headerName: 'Phân Loại Lương', width: 180, filter: true },
        { field: 'ghichu', headerName: 'Ghi Chú', width: 200, filter: true },
    ], [])

    const defaultVisibleColumns = useMemo(() => {
        return columns
            .map(col => col.field)
            .filter((field): field is string => !!field)
    }, [columns])

    const columnVisibility = useColumnVisibility({
        defaultVisibleColumns
    })

    const handleSearch = async () => {
        if (!selectedMonth) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng chọn tháng',
                variant: 'destructive',
            })
            return
        }

        try {
            // Construct ISO date string for the selected month (first day)
            // Example: "2026-01-01T00:00:00.000Z"
            const dateStr = selectedMonth + '-01'
            const isoDate = new Date(dateStr).toISOString()

            const result = await searchMutation.mutateAsync({
                month: isoDate,
                isNV: isNV
            })

            // Handle response data structure
            let finalData: SalaryStatisticsItem[] = []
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

            // Include STT column manually for excel
            columnsData.unshift({ field: 'stt', headerName: 'STT', width: 50 })

            const savedConfig = useExcelConfigStore.getState().config
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Thong_Ke_Luong_CBCNV', {
                ...savedConfig,
                sheetName: 'Thong Ke Luong',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `Thong_Ke_Luong_CBCNV_${selectedMonth}_${timestamp}.xlsx`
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
                        <div className="w-40">
                            <MonthPicker
                                value={selectedMonth}
                                onValueChange={setSelectedMonth}
                                placeholder="Chọn tháng..."
                                className="h-8 text-xs"
                            />
                        </div>

                        <div className="flex items-center gap-2 px-3 py-0 rounded border border-gray-300 bg-gray-50 h-8">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="radio"
                                    checked={isNV === true}
                                    onChange={() => setIsNV(true)}
                                    className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                />
                                <span className="text-xs font-medium text-gray-700">Nhân viên</span>
                            </label>
                            <div className="w-px h-4 bg-gray-300"></div>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="radio"
                                    checked={isNV === false}
                                    onChange={() => setIsNV(false)}
                                    className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                />
                                <span className="text-xs font-medium text-gray-700">Công nhân</span>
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
                        onClick={() => setShowCreateDialog(true)}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                        disabled={!selectedMonth}
                    >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Thêm mới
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
                    getRowId={(params) => `${params.data.sothe}_${params.data.donvi}`}
                />
            </div>

            <CreateSalaryStatisticsDialog
                open={showCreateDialog}
                onOpenChange={setShowCreateDialog}
                selectedMonth={selectedMonth}
                onSuccess={handleSearch}
            />
        </div>
    )
}
