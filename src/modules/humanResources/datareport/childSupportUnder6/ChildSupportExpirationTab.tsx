import { useState, useMemo, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Search, Loader2, Download } from 'lucide-react'
import { useGetChildSupportExpiration, useGetFactories, useGetChildSupportResigned } from './hooks'
import type { ChildSupportExpirationItem, ChildSupportExpirationRequest, ChildSupportResignedItem } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50

export default function ChildSupportExpirationTab() {
    const { toast } = useToast()
    const expirationMutation = useGetChildSupportExpiration()
    const resignedMutation = useGetChildSupportResigned()
    const factoriesQuery = useGetFactories()

    // Type union for data state
    const [data, setData] = useState<(ChildSupportExpirationItem | ChildSupportResignedItem)[]>([])

    const [year, setYear] = useState<number>(new Date().getFullYear())
    const [factory, setFactory] = useState<string>('')
    const [viewMode, setViewMode] = useState<'expiration' | 'resigned'>('expiration')
    const [isAllYears, setIsAllYears] = useState(false)
    const [isExporting, setIsExporting] = useState(false)

    // Clear data when switching modes
    useEffect(() => {
        setData([])
        if (viewMode === 'resigned') {
            setFactory('') // Factory might be irrelevant in resigned mode, or reset it
        }
    }, [viewMode])

    // Format money helper
    const formatMoney = (params: any) => {
        const value = params.value
        if (!value && value !== 0) return ''
        return new Intl.NumberFormat('en-US').format(value)
    }

    // Format date helper
    const formatDate = (params: any) => {
        const dateString = params.value
        if (!dateString) return ''
        if (dateString.startsWith('0001-01-01')) return '' // Handle default zero date
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return dateString
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
    }

    // Format month year helper (3-2026 -> 03-2026)
    const formatMonthYear = (params: any) => {
        const val = params.value as string
        if (!val) return ''
        const parts = val.split('-')
        if (parts.length === 2) {
            const month = parts[0].padStart(2, '0')
            const year = parts[1]
            return `${month}-${year}`
        }
        return val
    }

    const columns: ColDef[] = useMemo(() => {
        const commonColumns: ColDef[] = [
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
        ]

        if (viewMode === 'expiration') {
            return [
                ...commonColumns,
                { field: 'department_ID', headerName: 'Mã Đơn Vị', width: 120, filter: true },
                { field: 'department_Name', headerName: 'Tên Đơn Vị', width: 200, filter: true },
                { field: 'factory', headerName: 'Xưởng', width: 100, filter: true },
                { field: 'thanghethan', headerName: 'Tháng Hết Hạn', width: 140, filter: true, valueFormatter: formatMonthYear },
                { field: 'date_Born_Baby', headerName: 'Ngày Sinh Con', width: 140, filter: true, valueFormatter: formatDate },
                { field: 'expiration_Date', headerName: 'Ngày Hết Hạn', width: 140, filter: true, valueFormatter: formatDate },
                { field: 'tuoi', headerName: 'Tuổi', width: 90, filter: true },
                { field: 'thangtuoi', headerName: 'Tháng Tuổi', width: 120, filter: true, valueFormatter: (params: any) => params.value == 0 ? '' : params.value },
                { field: 'date_Come_In', headerName: 'Ngày Vào', width: 120, filter: true, valueFormatter: formatDate },
                { field: 'signed_Contract_Date', headerName: 'Ngày Ký HĐ', width: 120, filter: true, valueFormatter: formatDate },
                {
                    field: 'tientc',
                    headerName: 'Tiền TC',
                    width: 110,
                    filter: true,
                    valueFormatter: formatMoney,
                    cellClass: 'ag-right-aligned font-medium text-green-700',
                    headerClass: 'ag-right-aligned'
                },
            ]
        } else {
            // Resigned Columns
            return [
                ...commonColumns,
                { field: 'department_ID', headerName: 'Mã Đơn Vị', width: 120, filter: true },
                { field: 'department_Old_ID', headerName: 'Đơn Vị Cũ', width: 120, filter: true },
                { field: 'factory', headerName: 'Xưởng', width: 100, filter: true },
                { field: 'date_Born_Baby', headerName: 'Ngày Sinh Con', width: 140, filter: true, valueFormatter: formatDate },
                { field: 'date_Quit_Company', headerName: 'Ngày Nghỉ Việc', width: 140, filter: true, valueFormatter: formatDate },
                { field: 'date_Come_In', headerName: 'Ngày Vào', width: 120, filter: true, valueFormatter: formatDate },
                { field: 'signed_Contract_Date', headerName: 'Ngày Ký HĐ', width: 120, filter: true, valueFormatter: formatDate },
                { field: 'expiration_Date', headerName: 'Ngày Hết Hạn', width: 140, filter: true, valueFormatter: formatDate },
                { field: 'tuoi', headerName: 'Tuổi', width: 90, filter: true }, // Assuming string representation
                { field: 'thangtuoi', headerName: 'Tháng Tuổi', width: 120, filter: true, valueFormatter: (params: any) => params.value == 0 ? '' : params.value },
                {
                    field: 'tientc',
                    headerName: 'Tiền TC',
                    width: 110,
                    filter: true,
                    valueFormatter: formatMoney,
                    cellClass: 'ag-right-aligned font-medium text-green-700',
                    headerClass: 'ag-right-aligned'
                },
                {
                    field: 'socon',
                    headerName: 'Số Con',
                    width: 90,
                    filter: true,
                    valueFormatter: (params: any) => params.value == 0 ? '' : params.value
                },
            ]
        }
    }, [viewMode])

    const defaultVisibleColumns = useMemo(() => {
        return columns
            .map(col => col.field)
            .filter((field): field is string => !!field)
    }, [columns])

    const columnVisibility = useColumnVisibility({
        defaultVisibleColumns
    })

    // Reset columns visibility when definition changes (needed because keys might change, but here mostly similar)
    useEffect(() => {
        columnVisibility.setVisibleColumns(new Set(defaultVisibleColumns))
    }, [defaultVisibleColumns])

    const visibleColumns = useMemo(() => {
        const cols = columns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))
        return cols
    }, [columns, columnVisibility.visibleColumns])

    const handleSearch = async () => {
        if (!year) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng nhập năm',
                variant: 'destructive',
            })
            return
        }

        try {
            if (viewMode === 'expiration') {
                const payload: ChildSupportExpirationRequest = {
                    year: year,
                    factory: factory
                }
                const result = await expirationMutation.mutateAsync(payload)
                setData(result.data || [])
            } else {
                // Resigned mode - API snippet indicates GET by year
                // fetch all if isAllYears is true
                const result = await resignedMutation.mutateAsync(isAllYears ? undefined : year)
                setData(result.data || [])
            }
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.response?.data?.messageVi || 'Tìm kiếm thất bại',
                variant: 'destructive',
            })
        }
    }

    const { isPending } = viewMode === 'expiration' ? expirationMutation : resignedMutation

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
            const sheetName = viewMode === 'expiration' ? 'Het_Han_Tro_Cap' : 'NV_Thoi_Viec_Tro_Cap'

            const buffer = await exportToExcel(dataWithSTT, columnsData, sheetName, {
                ...savedConfig,
                sheetName: sheetName,
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `${sheetName}_${timestamp}.xlsx`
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
                        {/* View Mode Switcher */}
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-gray-300 bg-gray-50 h-8">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="radio"
                                    checked={viewMode === 'expiration'}
                                    onChange={() => setViewMode('expiration')}
                                    className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                />
                                <span className="text-xs font-medium text-gray-700">Hết hạn</span>
                            </label>
                            <div className="w-px h-4 bg-gray-300"></div>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="radio"
                                    checked={viewMode === 'resigned'}
                                    onChange={() => setViewMode('resigned')}
                                    className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                />
                                <span className="text-xs font-medium text-gray-700">Trợ cấp đã thôi việc</span>
                            </label>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="w-24">
                                <Input
                                    type="number"
                                    value={year}
                                    onChange={(e) => setYear(parseInt(e.target.value))}
                                    placeholder="Năm..."
                                    className="h-8 text-xs disabled:bg-gray-100 disabled:text-gray-400"
                                    disabled={viewMode === 'resigned' && isAllYears}
                                />
                            </div>

                            {viewMode === 'resigned' && (
                                <label className="flex items-center gap-1.5 cursor-pointer select-none bg-gray-50 px-2 py-1 rounded border border-gray-300 hover:bg-gray-100 h-8">
                                    <input
                                        type="checkbox"
                                        checked={isAllYears}
                                        onChange={(e) => setIsAllYears(e.target.checked)}
                                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-xs font-medium text-gray-700">Tất cả</span>
                                </label>
                            )}
                        </div>

                        {viewMode === 'expiration' && (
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
                        )}

                        <Button
                            onClick={handleSearch}
                            size="sm"
                            className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                            disabled={isPending}
                        >
                            <Search className="h-3.5 w-3.5 mr-1" />
                            {isPending ? 'Đang tìm...' : 'Tìm kiếm'}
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

            {isExporting && (
                <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
                    <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Đang xuất Excel...</span>
                    </div>
                </div>
            )}

            <div className="flex-1 min-h-0 relative flex flex-col border rounded-md overflow-hidden bg-white">
                {isPending && !data.length ? (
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
