import { useState, useMemo, useEffect } from 'react'
import { useGetMonthlyChildSupport } from './hooks'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { MonthPicker } from '@/components/ui/month_picker'
import { Search, Loader2, Download, Send } from 'lucide-react'
import type { MonthlyChildSupportItem } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import TransferChildSupportDialog from './TransferChildSupportDialog'

const ITEMS_PER_PAGE = 50

export default function MonthlyTransferTab() {
    const { toast } = useToast()
    const searchMutation = useGetMonthlyChildSupport()
    const [data, setData] = useState<MonthlyChildSupportItem[]>([])
    const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7))
    const [showTransferDialog, setShowTransferDialog] = useState(false)
    const [donViTam, setDonViTam] = useState(false)
    const [isExporting, setIsExporting] = useState(false)

    const formatMoney = (value: number | string) => {
        if (!value && value !== 0) return ''
        const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '').replace(/\./g, '')) : value
        // Nếu parse thất bại (NaN) thì trả về giá trị gốc dạng string
        if (typeof num === 'number' && isNaN(num)) return String(value)
        return new Intl.NumberFormat('en-US').format(num as number)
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
        { field: 'person_ID', headerName: 'Mã NV', width: 90, pinned: 'left', filter: true },
        { field: 'person_Name', headerName: 'Họ Tên', width: 160, pinned: 'left', filter: true },
        { field: 'nV_GioiTinh', headerName: 'Giới Tính', width: 100, filter: true },
        { field: 'department_Current', headerName: 'Đơn Vị', width: 100, filter: true },
        { field: 'month_Year', headerName: 'Tháng/Năm', width: 120, filter: true },
        { field: 'ngayNhap', headerName: 'Ngày Nhập', width: 120, filter: true },
        { field: 'date_Born_Baby', headerName: 'Ngày Sinh Con', width: 140, filter: true },
        { field: 'expiration_Date', headerName: 'Ngày Hết Hạn', width: 140, filter: true },
        { field: 'tuoi', headerName: 'Tuổi', width: 80, filter: true },
        { field: 'thangtuoi', headerName: 'Tháng Tuổi', width: 120, filter: true },
        { field: 'socoN_SD', headerName: 'Số Con SD', width: 120, filter: true },
        {
            field: 'chK_SANHDOI',
            headerName: 'Sinh Đôi',
            width: 110,
            filter: true,
            cellClass: 'ag-center-aligned',
            cellRenderer: (params: any) => (
                <div className="flex items-center justify-center w-full h-full">
                    <input
                        type="checkbox"
                        checked={params.value === "True" || params.value === true}
                        disabled
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-100"
                        style={{ accentColor: '#2563eb' }}
                    />
                </div>
            )
        },
        {
            field: 'sotientc',
            headerName: 'Số Tiền TC',
            width: 110,
            filter: true,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            valueFormatter: (params) => formatMoney(params.value)
        },
        {
            field: 'sotienduochuong',
            headerName: 'Tiền Được Hưởng',
            width: 160,
            filter: true,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            valueFormatter: (params) => formatMoney(params.value)
        },
        { field: 'hdNgayKy', headerName: 'Ngày Ký HĐ', width: 120, filter: true },
        { field: 'daky', headerName: 'Đã Ký', width: 100, filter: true, cellClass: 'ag-center-aligned' },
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
            const dateStr = selectedMonth + '-01'
            await searchMutation.mutateAsync({
                thangnam: dateStr,
                donViTam: donViTam
            })
        } catch (err) {
            // Error handled by mutation
        }
    }

    useEffect(() => {
        if (searchMutation.data) {
            const responseData = searchMutation.data as any


            let finalData: MonthlyChildSupportItem[] = []
            if (Array.isArray(responseData)) {
                finalData = responseData
            } else if (responseData.data && Array.isArray(responseData.data)) {
                finalData = responseData.data
            }


            setData(finalData)
        }
    }, [searchMutation.data])

    const visibleColumns = useMemo(() => {
        const cols = columns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))

        return cols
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

            const columnsData = columns.filter(c => c.field !== undefined).map(c => ({
                field: c.field!,
                headerName: c.headerName || '',
                width: c.width || 100
            }))

            const savedConfig = useExcelConfigStore.getState().config
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Chuyen_Tro_Cap', {
                ...savedConfig,
                sheetName: 'DS Chuyen Tro Cap',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `DS_Chuyen_Tro_Cap_${timestamp}.xlsx`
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

    const handleTransferClick = () => {
        if (!selectedMonth || data.length === 0) return
        setShowTransferDialog(true)
    }

    return (
        <div className="flex flex-col h-full min-h-0 flex-1 relative">
            <style>{TABLE_HEADER_STYLE}</style>

            <div className="flex justify-between items-center mb-1 pb-1 gap-2 flex-none">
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
                            <MonthPicker
                                value={selectedMonth}
                                onValueChange={setSelectedMonth}
                                placeholder="Chọn tháng..."
                                className="h-8 text-xs"
                            />
                        </div>

                        <label className="flex items-center gap-2 text-sm cursor-pointer select-none bg-gray-50 px-2 py-1 rounded border border-gray-200 hover:bg-gray-100 h-8">
                            <input
                                type="checkbox"
                                checked={donViTam}
                                onChange={(e) => setDonViTam(e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-medium">Đơn vị tạm</span>
                        </label>

                        <Button
                            onClick={handleSearch}
                            size="sm"
                            className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                            disabled={searchMutation.isPending}
                        >
                            <Search className="h-3.5 w-3.5 mr-1" />
                            {searchMutation.isPending ? 'Đang tìm...' : 'Tìm kiếm'}
                        </Button>
                    </div>
                </div>

                <div className="flex gap-1.5">
                    <Button
                        onClick={handleExportExcel}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                        disabled={data.length === 0 || isExporting}
                    >
                        <Download className="h-3.5 w-3.5 mr-1" />
                        {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
                    </Button>
                    <Button
                        onClick={handleTransferClick}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-orange-600 hover:!bg-orange-700 !text-white"
                        disabled={data.length === 0}
                    >
                        <Send className="h-3.5 w-3.5 mr-1" />
                        Chuyển trợ cấp
                    </Button>
                </div>
            </div>

            {/* Loading overlay khi export */}
            {isExporting && (
                <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
                    <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Đang xuất Excel...</span>
                    </div>
                </div>
            )}

            {showTransferDialog && (
                <TransferChildSupportDialog
                    open={showTransferDialog}
                    onOpenChange={setShowTransferDialog}
                    thangnam={selectedMonth}
                    donViTam={donViTam}
                    count={data.length}
                    onSuccess={() => {
                        // Optional: Refresh data or show specific success message handled in dialog
                    }}
                />
            )}

            <div className="flex-1 min-h-0 relative flex flex-col">
                {searchMutation.isPending && !data.length ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 z-[100]">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : null}

                <StandardDataTable
                    rowData={data}
                    columnDefs={visibleColumns}
                    paginationPageSize={ITEMS_PER_PAGE}
                />
            </div>
        </div>
    )
}
