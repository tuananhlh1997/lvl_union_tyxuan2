import { useState, useMemo, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import { useToast } from '@/components/ui/use-toast'
import { useExecuteStatReqAddPersonnel, useDepartments } from './hooks'
import type { DepartmentItem, StatReqAddPersonnelItem } from './api'
import { Loader2, Search, Download } from 'lucide-react'
import { Combobox } from '@/components/ui/combobox'
import dayjs from 'dayjs'
import { DatePicker } from '@/components/ui/date_picker'
import { MonthPicker } from '@/components/ui/month_picker'
import type { ColDef } from 'ag-grid-community'
import { useColumnVisibility } from '@/shared/hooks'
import PersonnelRequestReportDialog from './PersonnelRequestReportDialog'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

export default function PersonnelRequestStatisticsPage() {
    const { toast } = useToast()
    const [selectedMonth, setSelectedMonth] = useState<string>(dayjs().format('YYYY-MM'))
    const [fromDate, setFromDate] = useState<string>('')
    const [toDate, setToDate] = useState<string>('')
    const [selectedDepartment, setSelectedDepartment] = useState<string>('')
    const [filterType, setFilterType] = useState<'month' | 'range' | 'all'>('month')
    const gridApiRef = useRef<any>(null)
    const [statRequestData, setStatRequestData] = useState<StatReqAddPersonnelItem[]>([])
    const [selectedRows, setSelectedRows] = useState<StatReqAddPersonnelItem[]>([])
    const [showReportDialog, setShowReportDialog] = useState(false)
    const [isExporting, setIsExporting] = useState(false)

    const { data: departments } = useDepartments()
    const searchMutation = useExecuteStatReqAddPersonnel()
    const isSearching = searchMutation.isPending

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

    const handleSearch = async () => {
        let thang = null
        let tuNgay = null
        let denNgay = null

        if (filterType === 'month' && selectedMonth) {
            // Ensure we send a valid date string for the month, e.g., first day of month
            thang = dayjs(selectedMonth, 'YYYY-MM').startOf('month').format('YYYY-MM-DD')
        } else if (filterType === 'range') {
            if (fromDate) tuNgay = fromDate
            if (toDate) denNgay = toDate
        }

        try {
            const result = await searchMutation.mutateAsync({
                thang,
                tuNgay,
                denNgay,
                donVi: selectedDepartment === 'all' ? '' : selectedDepartment
            })
            setStatRequestData(result || [])
        } catch (error: any) {
            toast({
                title: "Lỗi",
                description: error?.response?.data?.message || "Có lỗi xảy ra khi tải dữ liệu",
                variant: "destructive"
            })
        }
    }

    const handleExportExcel = async () => {
        if (statRequestData.length === 0) {
            toast({
                title: 'Lỗi',
                description: 'Không có dữ liệu để xuất',
                variant: 'destructive',
            })
            return
        }

        setIsExporting(true)
        try {
            const dataWithSTT = statRequestData.map((item, index) => ({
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
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Thong_Ke_Yeu_Cau_Nhan_Su', {
                ...savedConfig,
                sheetName: 'DS Yeu Cau Nhan Su',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            // Construct filename
            const datePart = filterType === 'month' ? selectedMonth : `${fromDate}_${toDate}`
            link.download = `Thong_Ke_Yeu_Cau_Nhan_Su_${datePart}_${timestamp}.xlsx`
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

    const columns: ColDef[] = useMemo(() => [
        {
            headerName: 'STT',
            width: 60,
            pinned: 'left',
            valueGetter: (params: any) => params.node.rowIndex + 1,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
        },
        { field: 'so', headerName: 'Số', width: 150, filter: true },
        { field: 'donvidenghi', headerName: 'Đơn vị đề nghị', width: 200, filter: true },
        { field: 'donvinhan', headerName: 'Đơn vị nhận', width: 200, filter: true },
        {
            field: 'songuoidenghi',
            headerName: 'Số người đề nghị',
            width: 150,
            filter: true,
            valueFormatter: (params: any) => params.value === 0 ? '' : params.value
        },
        {
            field: 'naM_BIENCHE',
            headerName: 'Nam Biên Chế',
            width: 140,
            filter: true,
            valueFormatter: (params: any) => params.value === 0 ? '' : params.value
        },
        {
            field: 'nU_BIENCHE',
            headerName: 'Nữ Biên Chế',
            width: 140,
            filter: true,
            valueFormatter: (params: any) => params.value === 0 ? '' : params.value
        },
        {
            field: 'naM_THUCTE',
            headerName: 'Nam Thực Tế',
            width: 140,
            filter: true,
            valueFormatter: (params: any) => params.value === 0 ? '' : params.value
        },
        {
            field: 'nU_THUCTE',
            headerName: 'Nữ Thực Tế',
            width: 140,
            filter: true,
            valueFormatter: (params: any) => params.value === 0 ? '' : params.value
        },
        { field: 'trinhdovanhoa', headerName: 'Trình độ văn hóa', width: 180, filter: true },
        {
            field: 'thoigian',
            headerName: 'Thời gian',
            width: 150,
            filter: true,
            valueFormatter: (params: any) => params.value ? dayjs(params.value).format('DD/MM/YYYY') : ''
        },
        { field: 'ghichu', headerName: 'Ghi chú', width: 250, filter: true },
        { field: 'maiso', headerName: 'Mã số ISO', width: 150, filter: true },
        { field: 'teN_BGD', headerName: 'Tên Ban Giám Đốc', width: 200, filter: true, hide: true },
        { field: 'teN_DENGHI', headerName: 'Người đề nghị', width: 200, filter: true, hide: true },
        {
            field: 'ngaytao',
            headerName: 'Ngày tạo',
            width: 150,
            filter: true,
            hide: true,
            valueFormatter: (params: any) => params.value ? dayjs(params.value).format('DD/MM/YYYY HH:mm') : ''
        },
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

    const visibleColumns = useMemo(() => {
        return columns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))
    }, [columns, columnVisibility.visibleColumns])

    return (
        <div className="flex flex-col h-full bg-white p-2 relative">
            <style>{TABLE_HEADER_STYLE}</style>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-1 pb-1 border-b border-gray-100 flex-none gap-2">
                <div className="flex flex-wrap gap-1.5 items-center relative w-full md:w-auto">
                    <ColumnSelector
                        columns={columns}
                        visibleColumns={columnVisibility.visibleColumns}
                        onToggleColumn={columnVisibility.toggleColumn}
                        showSidebar={columnVisibility.showColumnSidebar}
                        sidebarRef={columnVisibility.sidebarRef}
                        buttonRef={columnVisibility.buttonRef}
                        onToggleSidebar={columnVisibility.setShowColumnSidebar}
                        disabled={!statRequestData || statRequestData.length === 0}
                    />

                    <div className="w-52">
                        <Combobox
                            value={filterType}
                            onValueChange={(val) => {
                                setFilterType(val as any)
                                if (val === 'range') {
                                    const today = dayjs().format('YYYY-MM-DD')
                                    setFromDate(today)
                                    setToDate(today)
                                }
                            }}
                            options={[
                                { value: 'month', label: 'Theo tháng' },
                                { value: 'range', label: 'Theo khoảng ngày' },
                                { value: 'all', label: 'Tất cả' }
                            ]}
                            placeholder="Chọn loại bộ lọc"
                            className="h-8 text-xs"
                        />
                    </div>

                    {filterType === 'month' && (
                        <div className="w-36">
                            <MonthPicker
                                value={selectedMonth}
                                onValueChange={setSelectedMonth}
                                placeholder="Chọn tháng"
                                className="h-8 text-xs"
                            />
                        </div>
                    )}

                    {filterType === 'range' && (
                        <>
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
                        </>
                    )}

                    <div className="w-48">
                        <Combobox
                            value={selectedDepartment}
                            onValueChange={setSelectedDepartment}
                            options={[
                                { value: 'all', label: 'Tất cả đơn vị' },
                                ...(departments?.map((dept: DepartmentItem) => ({
                                    value: dept.department_ID,
                                    label: dept.department_Name
                                })) || [])
                            ]}
                            placeholder="Chọn đơn vị"
                            className="h-8 text-xs"
                        />
                    </div>

                    <Button
                        onClick={handleSearch}
                        size="sm"
                        className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                        disabled={isSearching}
                    >
                        {isSearching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                        Tìm kiếm
                    </Button>
                </div>

                <div className="flex gap-1.5">
                    <Button
                        onClick={() => setShowReportDialog(true)}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
                        disabled={selectedRows.length === 0}
                    >
                        <Search className="h-3.5 w-3.5 mr-1" />
                        Xem báo cáo
                    </Button>
                    <Button
                        onClick={handleExportExcel}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                        disabled={statRequestData.length === 0 || isExporting}
                    >
                        <Download className="h-3.5 w-3.5 mr-1" />
                        {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
                    </Button>
                </div>
            </div>

            <div className="flex-1 min-h-0 relative flex flex-col border rounded-md overflow-hidden">
                {isSearching && statRequestData.length === 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 z-[100]">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : null}

                <StandardDataTable
                    rowData={statRequestData}
                    columnDefs={visibleColumns}
                    onGridReady={(params) => {
                        gridApiRef.current = params.api
                    }}
                    getRowId={(params) => `${params.data.so}_${params.data.maiso}`}
                    onSelectionChanged={(params) => {
                        const selectedNodes = params.api.getSelectedNodes()
                        const selectedData = selectedNodes.map((node: any) => node.data).filter((d: any) => d)
                        setSelectedRows(selectedData)
                    }}
                    rowSelection={{
                        mode: 'multiRow',
                        checkboxes: true,
                        headerCheckbox: true,
                        enableClickSelection: false,
                    }}
                    selectionColumnDef={selectionColumnDef}
                />
            </div>

            <PersonnelRequestReportDialog
                open={showReportDialog}
                onOpenChange={setShowReportDialog}
                data={selectedRows}
            />
        </div>
    )
}
