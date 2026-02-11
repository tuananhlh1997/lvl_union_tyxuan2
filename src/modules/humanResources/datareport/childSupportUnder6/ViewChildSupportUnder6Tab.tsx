import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { MonthPicker } from '@/components/ui/month_picker'
import { Combobox } from '@/components/ui/combobox'
import { Search, Loader2, Download } from 'lucide-react'
import { useGetChildSupportUnder6YearsOld, useGetFactories } from './hooks'
import type { ChildSupportUnder6Item, ChildSupportUnder6Request } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50

export default function ViewChildSupportUnder6Tab() {
    const { toast } = useToast()
    const searchMutation = useGetChildSupportUnder6YearsOld()
    const factoriesQuery = useGetFactories()
    const [data, setData] = useState<ChildSupportUnder6Item[]>([])
    const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7))
    const [factory, setFactory] = useState<string>('')
    const [isChiTiet, setIsChiTiet] = useState(true)
    const [isNgayHienTai, setIsNgayHienTai] = useState(true)
    const [isExporting, setIsExporting] = useState(false)

    // Format money helper
    const formatMoney = (value: number) => {
        return new Intl.NumberFormat('en-US').format(value)
    }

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

    const columns: ColDef[] = useMemo(() => {
        const detailColumns: ColDef[] = [
            {
                headerName: 'STT',
                width: 60,
                pinned: 'left',
                valueGetter: (params: any) => params.node.rowIndex + 1,
                cellClass: 'ag-center-aligned',
                headerClass: 'ag-center-aligned',
            },
            { field: 'person_id', headerName: 'Mã NV', width: 90, pinned: 'left', filter: true },
            { field: 'person_name', headerName: 'Họ Tên', width: 160, pinned: 'left', filter: true },
            { field: 'department_current', headerName: 'Đơn Vị', width: 120, filter: true },
            { field: 'factory', headerName: 'Xưởng', width: 100, filter: true },
            { field: 'ngaynhap', headerName: 'Ngày Nhập', width: 120, filter: true, valueFormatter: (params) => formatDate(params.value) },
            { field: 'date_come_in', headerName: 'Ngày Vào', width: 120, filter: true, valueFormatter: (params) => formatDate(params.value) },
            { field: 'date_born_baby', headerName: 'Ngày Sinh Con', width: 140, filter: true, valueFormatter: (params) => formatDate(params.value) },
            { field: 'exporation_date', headerName: 'Ngày Hết Hạn', width: 140, filter: true, valueFormatter: (params) => formatDate(params.value) },
            { field: 'hdNgayKy', headerName: 'Ngày Ký HĐ', width: 130, filter: true, valueFormatter: (params) => formatDate(params.value) },
            { field: 'tuoi', headerName: 'Tuổi', width: 90, filter: true, valueFormatter: (params) => params.value === 0 ? '' : params.value },
            { field: 'thangtuoi', headerName: 'Tháng Tuổi', width: 130, filter: true, valueFormatter: (params) => params.value === 0 ? '' : params.value },
            {
                field: 'sotientc',
                headerName: 'Số Tiền TC',
                width: 130,
                filter: true,
                cellClass: 'ag-right-aligned font-medium text-green-700',
                headerClass: 'ag-right-aligned',
                valueFormatter: (params) => formatMoney(params.value)
            },
            { field: 'thangnam', headerName: 'Tháng/Năm', width: 130, filter: true },
            { field: 'chK_SANHDOI', headerName: 'Sinh Đôi', width: 110, filter: true, valueFormatter: (params) => params.value === 0 || params.value === '0' ? '' : params.value },
            { field: 'ts', headerName: 'TS', width: 70, filter: true, valueFormatter: (params) => params.value === 0 || params.value === '0' ? '' : params.value },
            { field: 'remark', headerName: 'Ghi Chú', width: 150, filter: true },
        ]

        const summaryColumns: ColDef[] = [
            {
                headerName: 'STT',
                width: 60,
                pinned: 'left',
                valueGetter: (params: any) => params.node.rowIndex + 1,
                cellClass: 'ag-center-aligned',
                headerClass: 'ag-center-aligned',
            },
            { field: 'department_Current', headerName: 'Đơn Vị', width: 120, pinned: 'left', filter: true },
            { field: 'department_Name', headerName: 'Tên Đơn Vị/Xưởng', width: 220, pinned: 'left', filter: true },
            { field: 'tongsl1c', headerName: 'SL 1 Con', width: 100, filter: true, valueFormatter: (params) => params.value === 0 ? '' : params.value },
            { field: 'tongsl2c', headerName: 'SL 2 Con', width: 100, filter: true, valueFormatter: (params) => params.value === 0 ? '' : params.value },
            { field: 'tongsd', headerName: 'Tổng Sinh Đôi', width: 140, filter: true, valueFormatter: (params) => params.value === 0 ? '' : params.value },
            { field: 'ts', headerName: 'Tổng Số LĐ', width: 120, filter: true, valueFormatter: (params) => params.value === 0 ? '' : params.value },
            { field: 'tongcon', headerName: 'Tổng Con', width: 120, filter: true, valueFormatter: (params) => params.value === 0 ? '' : params.value },
            {
                field: 'tongtien',
                headerName: 'Tổng Tiền',
                width: 150,
                filter: true,
                cellClass: 'ag-right-aligned font-medium text-green-700',
                headerClass: 'ag-right-aligned',
                valueFormatter: (params) => (!params.value || params.value === 0) ? '' : formatMoney(params.value)
            },
            {
                field: 'tongtieN_BOTS',
                headerName: 'Tiền Bổ Sung',
                width: 150,
                filter: true,
                cellClass: 'ag-right-aligned font-medium text-green-700',
                headerClass: 'ag-right-aligned',
                valueFormatter: (params) => (!params.value || params.value === 0) ? '' : formatMoney(params.value)
            },
        ]

        return isChiTiet ? detailColumns : summaryColumns
    }, [isChiTiet])

    const defaultVisibleColumns = useMemo(() => {
        return columns
            .map(col => col.field)
            .filter((field): field is string => !!field)
    }, [columns])

    const columnVisibility = useColumnVisibility({
        defaultVisibleColumns
    })

    // Reset visible columns when switching between detail/summary view
    useEffect(() => {
        columnVisibility.setVisibleColumns(new Set(defaultVisibleColumns))
    }, [defaultVisibleColumns])

    const handleSearch = useCallback(async () => {
        if (!selectedMonth && !isNgayHienTai) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng chọn tháng',
                variant: 'destructive',
            })
            return
        }

        try {
            let dateStr = ''

            if (isNgayHienTai) {
                const now = new Date()
                const year = now.getFullYear()
                const month = String(now.getMonth() + 1).padStart(2, '0')
                const day = String(now.getDate()).padStart(2, '0')
                dateStr = `${year}-${month}-${day}`
            } else {
                dateStr = `${selectedMonth}-01`
            }

            const payload: ChildSupportUnder6Request = {
                ngay: dateStr,
                factory: factory,
                isChiTiet: isChiTiet,
                isNgayHienTai: isNgayHienTai
            }

            const result = await searchMutation.mutateAsync(payload)
            if (result.data) {
                setData(result.data)
            } else {
                setData([])
            }
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.response?.data?.messageVi || 'Tìm kiếm thất bại',
                variant: 'destructive',
            })
        }
    }, [selectedMonth, factory, isChiTiet, isNgayHienTai, searchMutation, toast])

    // Clear data when switching views to avoid mismatch
    useEffect(() => {
        setData([])
    }, [isChiTiet])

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

            // Manually add STT column
            columnsData.unshift({ field: 'stt', headerName: 'STT', width: 60 })

            const savedConfig = useExcelConfigStore.getState().config
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Xem_Tro_Cap_Con_6_Tuoi', {
                ...savedConfig,
                sheetName: 'Xem Tro Cap Con 6 Tuoi',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `Xem_Tro_Cap_Con_6_Tuoi_${timestamp}.xlsx`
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

    // Prepare factory items for Combobox
    // Check if factoriesQuery.data exists and has a data property which is an array
    const factoryItems = useMemo(() => {
        const items = factoriesQuery.data?.data
        if (Array.isArray(items)) {
            return items.map((f: any) => ({ value: f.factory, label: f.factory }))
        }
        return []
    }, [factoriesQuery.data])

    return (
        <div className="flex flex-col h-full min-h-0 flex-1 relative">
            <style>{TABLE_HEADER_STYLE}</style>

            <div className="flex justify-between items-center mb-1 pb-1 gap-2 flex-none flex-wrap">
                <div className="flex gap-1.5 items-center relative flex-wrap">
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

                    <div className="flex gap-1.5 items-center flex-wrap">
                        <div className="w-36">
                            <MonthPicker
                                value={selectedMonth}
                                onValueChange={setSelectedMonth}
                                placeholder="Chọn tháng..."
                                className="h-8 text-xs"
                            />
                        </div>

                        <div className="w-28">
                            <Combobox
                                options={factoryItems}
                                value={factory}
                                onValueChange={setFactory}
                                placeholder="Chọn xưởng..."
                                className="w-full h-8 text-xs"
                                compact
                            />
                        </div>

                        <label className="flex items-center gap-2 text-sm cursor-pointer select-none bg-gray-50 px-2 py-1 rounded border border-gray-200 hover:bg-gray-100 h-8">
                            <input
                                type="checkbox"
                                checked={isChiTiet}
                                onChange={(e) => setIsChiTiet(e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-medium">Chi tiết</span>
                        </label>

                        <label className="flex items-center gap-2 text-sm cursor-pointer select-none bg-gray-50 px-2 py-1 rounded border border-gray-200 hover:bg-gray-100 h-8">
                            <input
                                type="checkbox"
                                checked={isNgayHienTai}
                                onChange={(e) => setIsNgayHienTai(e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-medium">Ngày hiện tại</span>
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

            <div className="flex-1 min-h-0 relative flex flex-col border rounded-md overflow-hidden bg-white">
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
