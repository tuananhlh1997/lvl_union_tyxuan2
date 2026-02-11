import { useState, useMemo, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Search, Loader2, Download, Upload, FileDown } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { MonthPicker } from '@/components/ui/month_picker'
import { useGetCommissionMoneyList, useImportCommissionExcel } from './hooks'
import type { CommissionMoneyItem } from './api'
import { downloadExcelTemplate } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import UpdateCommissionDialog from './UpdateCommissionDialog'
import DeleteCommissionDialog from './DeleteCommissionDialog'
import BatchUpdateCommissionDialog from './BatchUpdateCommissionDialog'
import { Layers } from 'lucide-react'

const ITEMS_PER_PAGE = 50

export default function CommissionMoneyPage() {
    const { toast } = useToast()
    const { data: permissions } = useCurrentUserPermissions('NS-NS-THH')
    const searchMutation = useGetCommissionMoneyList()
    const importMutation = useImportCommissionExcel()
    const [data, setData] = useState<CommissionMoneyItem[]>([])
    const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7))
    const [isExporting, setIsExporting] = useState(false)
    const [isImporting, setIsImporting] = useState(false)
    const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false)
    const [showUpdateDialog, setShowUpdateDialog] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [showBatchUpdateDialog, setShowBatchUpdateDialog] = useState(false)
    const [selectedItem, setSelectedItem] = useState<CommissionMoneyItem | null>(null)
    const [selectedRows, setSelectedRows] = useState<CommissionMoneyItem[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)
    const gridApiRef = useRef<any>(null)

    // Format money helper
    const formatMoney = (value: number | string) => {
        if (!value && value !== 0) return ''
        const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '').replace(/\./g, '')) : value
        if (typeof num === 'number' && isNaN(num)) return String(value)
        return new Intl.NumberFormat('vi-VN').format(num as number)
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

    const handleEditClick = (item: CommissionMoneyItem) => {
        setSelectedItem(item)
        setShowUpdateDialog(true)
    }

    const handleUpdateSuccess = (updatedMoney: number) => {
        if (!selectedItem) return

        setData(prevData => prevData.map(item => {
            if (item.stNguoiGT === selectedItem.stNguoiGT &&
                item.stNguoiDuocGT === selectedItem.stNguoiDuocGT) {
                return { ...item, commission_Money: updatedMoney }
            }
            return item
        }))
    }

    const handleDeleteClick = (item: CommissionMoneyItem) => {
        setSelectedItem(item)
        setShowDeleteDialog(true)
    }

    const handleDeleteSuccess = () => {
        if (!selectedItem) return

        setData(prevData => prevData.filter(item =>
            !(item.stNguoiGT === selectedItem.stNguoiGT &&
                item.stNguoiDuocGT === selectedItem.stNguoiDuocGT)
        ))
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
        {
            colId: 'actions',
            field: 'actions',
            headerName: 'Thao tác',
            width: 80,
            pinned: 'left',
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            cellRenderer: (params: any) => {
                if (!params.data) return null
                return (
                    <div className="flex gap-1 justify-center items-center">
                        <button
                            onClick={() => handleEditClick(params.data)}
                            className="p-1 rounded transition-colors text-yellow-600 hover:bg-yellow-100"
                            title="Cập nhật"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button
                            onClick={() => handleDeleteClick(params.data)}
                            className="p-1 rounded transition-colors text-red-600 hover:bg-red-100"
                            title="Xóa"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>
                )
            }
        },
        { field: 'stNguoiGT', headerName: 'Mã NV GT', width: 120, pinned: 'left', filter: true },
        { field: 'tenNguoiGT', headerName: 'Họ Tên Cán Bộ Giới Thiệu', width: 200, pinned: 'left', filter: true },
        { field: 'bpNguoiGT', headerName: 'Bộ Phận Người Giới Thiệu', width: 200, filter: true },
        { field: 'stNguoiDuocGT', headerName: 'Mã NV (Được GT)', width: 150, filter: true },
        { field: 'tenNguoiDuocGT', headerName: 'Họ Tên Người Được Giới Thiệu', width: 220, filter: true },
        { field: 'bpNguoiDuocGT', headerName: 'Bộ Phận Người Được GT', width: 180, filter: true },
        {
            field: 'ngayVaoCT',
            headerName: 'Ngày Vào Công Ty',
            width: 150,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            field: 'commission_Money',
            headerName: 'Tiền Hoa Hồng',
            width: 140,
            filter: true,
            cellClass: 'ag-right-aligned font-medium text-green-700',
            headerClass: 'ag-right-aligned',
            valueFormatter: (params) => formatMoney(params.value)
        },
    ], [])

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
            // API expects "yearmonth": "2026-01-09" (ISO-like date string)
            // MonthPicker gives YYYY-MM
            const dateStr = selectedMonth + '-01'
            // We can just send YYYY-MM-DD string directly if API accepts it or ISO?
            // "2026-01-09" usage implies YYYY-MM-DD. Let's send 1st day of month.
            const requestDate = dateStr // "YYYY-MM-01"

            const result = await searchMutation.mutateAsync({
                yearmonth: requestDate
            })

            // Check if result is wrapped in data or direct arrays
            let finalData: CommissionMoneyItem[] = []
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
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Tien_Hoa_Hong', {
                ...savedConfig,
                sheetName: 'DS Tien Hoa Hong',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `DS_Tien_Hoa_Hong_${selectedMonth}_${timestamp}.xlsx`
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

    const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (!selectedMonth) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng chọn tháng trước khi import',
                variant: 'destructive',
            })
            return
        }

        setIsImporting(true)
        try {
            const dateStr = selectedMonth + '-01'
            const isoDate = new Date(dateStr).toISOString()

            const result = await importMutation.mutateAsync({ file, yearmonth: isoDate })

            if (result.success) {
                toast({
                    title: 'Thành công',
                    description: result.messageVi || `Import thành công ${result.data.successCount}/${result.data.totalRows} dòng`,
                    variant: 'success',
                })
                // Reload data after import
                handleSearch()
            } else {
                toast({
                    title: 'Lỗi',
                    description: result.messageVi || result.message || 'Import thất bại',
                    variant: 'destructive',
                })
            }
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.response?.data?.messageVi || err?.response?.data?.message || 'Có lỗi xảy ra khi import',
                variant: 'destructive',
            })
        } finally {
            setIsImporting(false)
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    const handleDownloadTemplate = async () => {
        setIsDownloadingTemplate(true)
        try {
            const response = await downloadExcelTemplate()
            const blob = new Blob([response.data], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'MauGioiThieu.xlsx'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)

            toast({
                title: 'Thành công',
                description: 'Tải file mẫu thành công',
                variant: 'success',
            })
        } catch (err: any) {
            toast({
                title: 'Lỗi',
                description: err?.response?.data?.messageVi || err?.response?.data?.message || 'Không thể tải file mẫu',
                variant: 'destructive',
            })
        } finally {
            setIsDownloadingTemplate(false)
        }
    }

    // Auto load on mount if permissions allow? Or wait for user action?
    const totalCommission = useMemo(() => {
        return data.reduce((sum, item) => sum + (item.commission_Money || 0), 0)
    }, [data])

    const pinnedBottomRowData = useMemo(() => {
        if (data.length === 0) return []
        return [{
            stNguoiGT: 'Tổng cộng:',
            commission_Money: totalCommission
        }]
    }, [totalCommission, data.length])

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
                        onClick={() => setShowBatchUpdateDialog(true)}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                        disabled={selectedRows.length === 0}
                    >
                        <Layers className="h-3.5 w-3.5 mr-1" />
                        Cập nhật hàng loạt ({selectedRows.length})
                    </Button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleImportExcel}
                        className="hidden"
                    />
                    <Button
                        onClick={() => fileInputRef.current?.click()}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-orange-500 hover:!bg-orange-600 !text-white"
                        disabled={isImporting || !selectedMonth}
                    >
                        <Upload className="h-3.5 w-3.5 mr-1" />
                        {isImporting ? 'Đang nhập...' : 'Nhập Excel'}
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
                    <Button
                        onClick={handleDownloadTemplate}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-gray-600 hover:!bg-gray-700 !text-white"
                        disabled={isDownloadingTemplate}
                    >
                        <FileDown className="h-3.5 w-3.5 mr-1" />
                        {isDownloadingTemplate ? 'Đang tải...' : 'Tải mẫu'}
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
                    pinnedBottomRowData={pinnedBottomRowData}
                    onGridReady={(params) => {
                        gridApiRef.current = params.api
                    }}
                    onSelectionChanged={(params) => {
                        const selectedNodes = params.api.getSelectedNodes()
                        const selectedData = selectedNodes.map((node: any) => node.data).filter((d: any) => d)
                        setSelectedRows(selectedData)
                    }}
                    getRowId={(params) => `${params.data.stNguoiGT}_${params.data.stNguoiDuocGT}`}
                    rowSelection={{
                        mode: 'multiRow',
                        checkboxes: true,
                        headerCheckbox: true,
                        enableClickSelection: false,
                    }}
                    selectionColumnDef={selectionColumnDef}
                />
            </div>

            <UpdateCommissionDialog
                open={showUpdateDialog}
                onOpenChange={setShowUpdateDialog}
                item={selectedItem}
                yearmonth={selectedMonth}
                onSuccess={handleUpdateSuccess}
            />

            <DeleteCommissionDialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
                item={selectedItem}
                yearmonth={selectedMonth}
                onSuccess={handleDeleteSuccess}
            />

            <BatchUpdateCommissionDialog
                open={showBatchUpdateDialog}
                onOpenChange={setShowBatchUpdateDialog}
                selectedItems={selectedRows}
                yearmonth={selectedMonth}
                onSuccess={(money) => {
                    handleSearch()
                    setSelectedRows([])
                    gridApiRef.current?.deselectAll()
                }}
            />
        </div>
    )
}
