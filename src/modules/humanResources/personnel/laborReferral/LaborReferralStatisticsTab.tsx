import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useGetLaborReferralStatisticsFactory, useGetLaborReferralStatisticsDepartment, useGetLaborReferralSummaryStatistics } from './hooks'
import { MonthPicker } from '@/components/ui/month_picker'
import { DatePicker } from '@/components/ui/date_picker'
import { Search, Loader2, Download } from 'lucide-react'
import type { ColDef } from 'ag-grid-community'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { exportTablesToSingleSheet, type ExcelColumnConfig } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { Combobox } from '@/components/ui/combobox'

export default function LaborReferralStatisticsTab() {
    const { toast } = useToast()
    const factoryStatsMutation = useGetLaborReferralStatisticsFactory()
    const departmentStatsMutation = useGetLaborReferralStatisticsDepartment()
    const summaryStatsMutation = useGetLaborReferralSummaryStatistics()

    // Filter states
    const [filterType, setFilterType] = useSessionStorage('labor_referral_filter_type', 'month', false)
    const [selectedMonth, setSelectedMonth] = useSessionStorage('labor_referral_stats_month', new Date().toISOString().slice(0, 7), false)
    const [fromDate, setFromDate] = useSessionStorage('labor_referral_from_date', '', false)
    const [toDate, setToDate] = useSessionStorage('labor_referral_to_date', '', false)

    // Data states
    const [factoryDataStr, setFactoryDataStr] = useSessionStorage('labor_referral_factory_data', '[]', false)
    const [departmentDataStr, setDepartmentDataStr] = useSessionStorage('labor_referral_dept_data', '[]', false)
    const [summaryDataStr, setSummaryDataStr] = useSessionStorage('labor_referral_summary_data', '[]', false)

    const [isExporting, setIsExporting] = useState(false)

    const factoryData = useMemo(() => {
        try {
            return typeof factoryDataStr === 'string' ? JSON.parse(factoryDataStr) : factoryDataStr
        } catch { return [] }
    }, [factoryDataStr])

    const departmentData = useMemo(() => {
        try {
            return typeof departmentDataStr === 'string' ? JSON.parse(departmentDataStr) : departmentDataStr
        } catch { return [] }
    }, [departmentDataStr])

    const summaryData = useMemo(() => {
        try {
            return typeof summaryDataStr === 'string' ? JSON.parse(summaryDataStr) : summaryDataStr
        } catch { return [] }
    }, [summaryDataStr])

    const handleSearch = async () => {
        let payload: any = {}

        if (filterType === 'month') {
            if (!selectedMonth) {
                toast({ title: 'Lỗi', description: 'Vui lòng chọn tháng', variant: 'destructive' })
                return
            }
            payload = { thang: new Date(selectedMonth + '-01').toISOString(), tuNgay: null, denNgay: null }
        } else {
            if (!fromDate || !toDate) {
                toast({ title: 'Lỗi', description: 'Vui lòng chọn từ ngày và đến ngày', variant: 'destructive' })
                return
            }
            payload = { thang: null, tuNgay: new Date(fromDate).toISOString(), denNgay: new Date(toDate).toISOString() }
        }

        try {
            const [factoryRes, deptRes, summaryRes] = await Promise.all([
                factoryStatsMutation.mutateAsync(payload),
                departmentStatsMutation.mutateAsync(payload),
                summaryStatsMutation.mutateAsync(payload)
            ])

            if (factoryRes.success) setFactoryDataStr(JSON.stringify(factoryRes.data || []))
            else setFactoryDataStr('[]')

            if (deptRes.success) setDepartmentDataStr(JSON.stringify(deptRes.data || []))
            else setDepartmentDataStr('[]')

            if (summaryRes.success) setSummaryDataStr(JSON.stringify(summaryRes.data || []))
            else setSummaryDataStr('[]')

        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: 'Lấy dữ liệu thống kê thất bại',
                variant: 'destructive',
            })
        }
    }

    const formatDate = (dateString: string) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return dateString
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
    }

    const factoryColumns: ColDef[] = useMemo(() => [
        {
            headerName: 'STT',
            width: 60,
            valueGetter: (p: any) => p.node.rowIndex + 1,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned'
        },
        { field: 'xuong', headerName: 'Xưởng', width: 150, filter: true },
        { field: 'slgioithieu', headerName: 'SL Giới Thiệu', width: 130, filter: true, cellClass: 'ag-center-aligned' },
        { field: 'tyle', headerName: 'Tỷ Lệ (%)', width: 120, filter: true, valueFormatter: (p: any) => p.value ? (p.value * 100).toFixed(2) + '%' : '', cellClass: 'ag-center-aligned' },
    ], [])

    const departmentColumns: ColDef[] = useMemo(() => [
        {
            headerName: 'STT',
            width: 60,
            valueGetter: (p: any) => p.node.rowIndex + 1,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned'
        },
        { field: 'xuong', headerName: 'Đơn Vị', width: 250, filter: true },
        { field: 'slgioithieu', headerName: 'SL Giới Thiệu', width: 130, filter: true, cellClass: 'ag-center-aligned' },
        { field: 'tyle', headerName: 'Tỷ Lệ (%)', width: 120, filter: true, valueFormatter: (p: any) => p.value ? (p.value * 100).toFixed(2) + '%' : '', cellClass: 'ag-center-aligned' },
    ], [])

    const summaryColumns: ColDef[] = useMemo(() => [
        { headerName: 'STT', width: 60, valueGetter: (p: any) => p.node.rowIndex + 1, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned' },
        { field: 'person_Serial_Key', headerName: 'Mã NV', width: 100, filter: true },
        { field: 'person_Name', headerName: 'Họ Tên', width: 180, filter: true },
        { field: 'department_Current', headerName: 'Đơn Vị', width: 120, filter: true },
        { field: 'gender', headerName: 'Giới Tính', width: 100, filter: true },
        { field: 'education', headerName: 'Học Vấn', width: 100, filter: true },
        {
            field: 'date_Come_In',
            headerName: 'Ngày Vào',
            width: 120,
            filter: true,
            valueFormatter: (p: any) => formatDate(p.value)
        },
        { field: 'person_ID_Referral', headerName: 'Mã NV GT', width: 120, filter: true },
        { field: 'person_Name1', headerName: 'Họ Tên GT', width: 180, filter: true },
        { field: 'department_Current_Referral', headerName: 'Đơn Vị GT', width: 120, filter: true },
        { field: 'workmanship_Results', headerName: 'Kết quả tay nghề', width: 150, filter: true },
        { field: 'skilled_Process', headerName: 'Quy trình', width: 150, filter: true },
        { field: 'wish', headerName: 'Nguyện vọng', width: 150, filter: true },
    ], [])

    const handleExportExcel = async () => {
        if (!factoryData.length && !departmentData.length && !summaryData.length) {
            toast({ title: 'Lỗi', description: 'Không có dữ liệu để xuất', variant: 'destructive' })
            return
        }

        setIsExporting(true)
        try {
            const savedConfig = useExcelConfigStore.getState().config || undefined

            const convertColumns = (cols: ColDef[]): ExcelColumnConfig[] => {
                return cols
                    .filter(c => c.field !== undefined || c.headerName === 'STT')
                    .map(c => {
                        if (c.headerName === 'STT') {
                            return { field: 'stt', headerName: 'STT', width: 60 }
                        }
                        return {
                            field: c.field,
                            headerName: c.headerName || '',
                            width: c.width || 100
                        }
                    })
            }

            const addSTT = (data: any[]) => data.map((item, index) => ({ stt: index + 1, ...item }))

            const tables = [
                {
                    title: 'Thống kê giới thiệu theo xưởng',
                    data: addSTT(factoryData),
                    columns: convertColumns(factoryColumns)
                },
                {
                    title: 'Thống kê giới thiệu theo đơn vị',
                    data: addSTT(departmentData),
                    columns: convertColumns(departmentColumns)
                },
                {
                    title: 'Danh sách chi tiết giới thiệu',
                    data: addSTT(summaryData),
                    columns: convertColumns(summaryColumns)
                }
            ]

            let fileName = 'Thong_Ke_Gioi_Thieu'
            if (filterType === 'month') {
                fileName += `_${selectedMonth}`
            } else if (fromDate && toDate) {
                fileName += `_${fromDate}_den_${toDate}`
            }

            const buffer = await exportTablesToSingleSheet(tables, fileName, savedConfig)

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `${fileName}_${timestamp}.xlsx`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)

            toast({ title: 'Thành công', description: 'Xuất Excel thành công', variant: 'success' })
        } catch (err: any) {
            console.error(err)
            toast({ title: 'Lỗi', description: 'Xuất Excel thất bại: ' + err.message, variant: 'destructive' })
        } finally {
            setIsExporting(false)
        }
    }

    const isLoading = factoryStatsMutation.isPending || departmentStatsMutation.isPending || summaryStatsMutation.isPending

    const filterOptions = [
        { value: 'month', label: 'Theo tháng' },
        { value: 'range', label: 'Theo giai đoạn' }
    ]

    return (
        <div className="flex flex-col h-full gap-4 pb-2 relative">
            <style>{TABLE_HEADER_STYLE}</style>

            {isExporting && (
                <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
                    <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Đang xuất Excel...</span>
                    </div>
                </div>
            )}

            <div className="flex items-center gap-1.5 border-b pb-2 flex-none flex-wrap">
                <Combobox
                    options={filterOptions}
                    value={filterType}
                    onValueChange={(val) => setFilterType(val)}
                    placeholder="Chọn loại"
                    className="w-[160px] h-8 text-xs bg-white"
                    compact
                />

                {filterType === 'month' ? (
                    <div className="w-40">
                        <MonthPicker
                            value={selectedMonth}
                            onValueChange={setSelectedMonth}
                            placeholder="Chọn tháng..."
                            className="h-8 text-xs"
                        />
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <div className="w-36">
                            <DatePicker
                                value={fromDate}
                                onValueChange={setFromDate}
                                placeholder="Từ ngày"
                                className="text-xs h-8"
                            />
                        </div>
                        <span className="text-gray-500 text-xs">-</span>
                        <div className="w-36">
                            <DatePicker
                                value={toDate}
                                onValueChange={setToDate}
                                placeholder="Đến ngày"
                                className="text-xs h-8"
                            />
                        </div>
                    </div>
                )}

                <Button
                    onClick={handleSearch}
                    size="sm"
                    className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    disabled={isLoading}
                >
                    <Search className="h-3.5 w-3.5 mr-1" />
                    {isLoading ? 'Đang tải...' : 'Xem thống kê'}
                </Button>
                <Button
                    onClick={handleExportExcel}
                    size="sm"
                    className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                    disabled={(!factoryData.length && !departmentData.length && !summaryData.length) || isExporting}
                >
                    <Download className="h-3.5 w-3.5 mr-1" />
                    {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
                </Button>
            </div>

            <div className="flex-1 flex flex-col gap-4 overflow-hidden">
                {/* Top Section: Factory and Department */}
                <div className="h-[45%] flex-none grid grid-cols-2 gap-4 overflow-hidden">
                    {/* Factory Stats */}
                    <div className="flex flex-col border rounded-lg overflow-hidden bg-white shadow-sm relative">
                        <div className="px-3 py-2 bg-gray-50 border-b font-semibold text-sm">Thống kê theo Xưởng</div>
                        {isLoading && !factoryData.length ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                            </div>
                        ) : null}
                        <div className="flex-1 overflow-hidden">
                            <StandardDataTable
                                rowData={factoryData}
                                columnDefs={factoryColumns}
                                paginationPageSize={ITEMS_PER_PAGE}
                                paginationPageSizeSelector={[20, 50, 100]}
                                getRowId={(p: any) => p.data.xuong || `f_${Math.random()}`}
                                emptyMessage="Không có dữ liệu"
                                showWrapper={false}
                            />
                        </div>
                    </div>

                    {/* Department Stats */}
                    <div className="flex flex-col border rounded-lg overflow-hidden bg-white shadow-sm relative">
                        <div className="px-3 py-2 bg-gray-50 border-b font-semibold text-sm">Thống kê theo Đơn vị</div>
                        {isLoading && !departmentData.length ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                            </div>
                        ) : null}
                        <div className="flex-1 overflow-hidden">
                            <StandardDataTable
                                rowData={departmentData}
                                columnDefs={departmentColumns}
                                paginationPageSize={ITEMS_PER_PAGE}
                                paginationPageSizeSelector={[20, 50, 100]}
                                getRowId={(p: any) => p.data.xuong || `d_${Math.random()}`}
                                emptyMessage="Không có dữ liệu"
                                showWrapper={false}
                            />
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Summary Stats */}
                <div className="flex-1 border rounded-lg overflow-hidden bg-white shadow-sm relative flex flex-col min-h-0">
                    <div className="px-3 py-2 bg-gray-50 border-b font-semibold text-sm">Danh sách chi tiết</div>
                    {isLoading && !summaryData.length ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    ) : null}
                    <div className="flex-1 overflow-hidden">
                        <StandardDataTable
                            rowData={summaryData}
                            columnDefs={summaryColumns}
                            paginationPageSize={ITEMS_PER_PAGE}
                            paginationPageSizeSelector={[20, 50, 100]}
                            getRowId={(p: any) => p.data.person_Serial_Key || `s_${Math.random()}`}
                            emptyMessage="Không có dữ liệu"
                            showWrapper={false}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

const ITEMS_PER_PAGE = 50
