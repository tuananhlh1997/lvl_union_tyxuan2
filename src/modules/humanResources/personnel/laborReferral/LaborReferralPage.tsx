import { useState, useMemo, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { DatePicker } from '@/components/ui/date_picker'
import { Search, Loader2, Download, Pencil, Trash, List, BarChart } from 'lucide-react'
import { useGetLaborReferral } from './hooks'
import type { LaborReferralItem, LaborReferralRequest } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

import UpdateLaborReferralDialog from './UpdateLaborReferralDialog'
import DeleteLaborReferralDialog from './DeleteLaborReferralDialog'
import LaborReferralStatisticsTab from './LaborReferralStatisticsTab'

const ITEMS_PER_PAGE = 50

export default function LaborReferralPage() {
    const { toast } = useToast()
    const searchMutation = useGetLaborReferral()
    const [data, setData] = useState<LaborReferralItem[]>([])
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10))
    const [isExporting, setIsExporting] = useState(false)
    const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [selectedItem, setSelectedItem] = useState<LaborReferralItem | null>(null)
    const [activeTab, setActiveTab] = useState<'list' | 'statistics'>('list')
    const gridRef = useRef<any>(null)

    const handleGridReady = useCallback((params: any) => {
        gridRef.current = params.api
    }, [])

    // Format date helper
    const formatDate = (params: any) => {
        const dateString = params.value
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
        {
            headerName: 'Thao tác',
            width: 80,
            pinned: 'left',
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            cellRenderer: (params: any) => (
                <div className="flex gap-1 justify-center items-center">
                    <button
                        onClick={() => {
                            setSelectedItem(params.data)
                            setIsUpdateDialogOpen(true)
                        }}
                        className="p-1 rounded hover:bg-yellow-100"
                        title="Sửa"
                    >
                        <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button
                        onClick={() => {
                            setSelectedItem(params.data)
                            setIsDeleteDialogOpen(true)
                        }}
                        className="p-1 rounded hover:bg-red-100"
                        title="Xóa"
                    >
                        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                </div>
            )
        },
        { field: 'sothe', headerName: 'Mã NV', width: 90, pinned: 'left', filter: true },
        { field: 'hoten', headerName: 'Họ Tên', width: 180, pinned: 'left', filter: true },
        { field: 'donvi', headerName: 'Đơn Vị', width: 150, filter: true },
        { field: 'gioitinh', headerName: 'Giới Tính', width: 100, filter: true },
        { field: 'staying_Address', headerName: 'Địa Chỉ', width: 400, filter: true },
        { field: 'trinhdo', headerName: 'Trình Độ', width: 120, filter: true },
        { field: 'ngayvao', headerName: 'Ngày Vào', width: 120, filter: true, valueFormatter: formatDate },
        { field: 'sothE_GIOITHIEU', headerName: 'Mã NV GT', width: 120, filter: true },
        { field: 'hoteN_GIOITHIEU', headerName: 'Họ Tên GT', width: 180, filter: true },
        { field: 'donvI_GIOITHIEU', headerName: 'Đơn Vị GT', width: 150, filter: true },
        { field: 'ketqua', headerName: 'Kết Quả', width: 120, filter: true },
        { field: 'congdoan', headerName: 'Công Đoạn', width: 150, filter: true },
        { field: 'nguyenvong', headerName: 'Nguyện Vọng', width: 150, filter: true },
    ], [])

    const defaultVisibleColumns = useMemo(() => {
        return columns
            .map(col => col.field)
            .filter((field): field is string => !!field)
    }, [columns])

    const columnVisibility = useColumnVisibility({
        defaultVisibleColumns
    })

    const visibleColumns = useMemo(() => {
        const cols = columns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))
        return cols
    }, [columns, columnVisibility.visibleColumns])

    const handleSearch = async () => {
        if (!selectedDate) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng chọn ngày',
                variant: 'destructive',
            })
            return
        }

        try {
            const payload: LaborReferralRequest = {
                ngay: selectedDate
            }

            const result: any = await searchMutation.mutateAsync(payload)
            if (result && result.data) {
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
    }

    const handleUpdateSuccess = (updatedItem?: LaborReferralItem) => {
        if (updatedItem) {
            // Update local state
            setData(prevData => prevData.map(item =>
                item.sothe === updatedItem.sothe ? updatedItem : item
            ))

            // Update grid directly
            if (gridRef.current) {
                gridRef.current.applyTransaction({ update: [updatedItem] })
            }
        } else {
            handleSearch()
        }
    }

    const handleDeleteSuccess = (deletedItem: LaborReferralItem) => {
        if (deletedItem) {
            // Update local state by removing item
            setData(prevData => prevData.filter(item =>
                !(item.sothe === deletedItem.sothe && item.ngayvao === deletedItem.ngayvao)
            ))

            // Update grid directly
            if (gridRef.current) {
                gridRef.current.applyTransaction({ remove: [deletedItem] })
            }
        }
    }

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
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Thong_Ke_LD_Gioi_Thieu', {
                ...savedConfig,
                sheetName: 'DS Gioi Thieu',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `LD_Gioi_Thieu_${timestamp}.xlsx`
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
        <div className="flex flex-col h-full min-h-0 flex-1 relative bg-white p-2">
            <style>{TABLE_HEADER_STYLE}</style>

            {/* Tabs */}
            <div className="relative mb-2 px-0.5 flex-none">
                <div className="flex gap-4 border-b-2 border-gray-200">
                    <button
                        onClick={() => setActiveTab('list')}
                        className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'list'
                            ? 'text-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <span className="flex items-center gap-1.5">
                            <List className="w-3.5 h-3.5" />
                            Danh sách lao động
                        </span>
                        {activeTab === 'list' && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('statistics')}
                        className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'statistics'
                            ? 'text-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <span className="flex items-center gap-1.5">
                            <BarChart className="w-3.5 h-3.5" />
                            Thống kê
                        </span>
                        {activeTab === 'statistics' && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
                        )}
                    </button>
                </div>
            </div>

            {activeTab === 'list' ? (
                <>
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

                            <div className="flex gap-2 items-center flex-wrap">
                                <div className="w-40">
                                    <DatePicker
                                        value={selectedDate}
                                        onValueChange={setSelectedDate}
                                        placeholder="YYYY-MM-DD"
                                        className="text-xs h-8"
                                    />
                                </div>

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
                            paginationPageSizeSelector={[20, 50, 100]}
                            onGridReady={handleGridReady}
                            getRowId={(params: any) => params.data.sothe}
                            showWrapper={false}
                        />
                    </div>

                    <UpdateLaborReferralDialog
                        open={isUpdateDialogOpen}
                        onOpenChange={setIsUpdateDialogOpen}
                        onSuccess={handleUpdateSuccess}
                        item={selectedItem}
                    />

                    <DeleteLaborReferralDialog
                        open={isDeleteDialogOpen}
                        onOpenChange={setIsDeleteDialogOpen}
                        onSuccess={handleDeleteSuccess}
                        item={selectedItem}
                    />
                </>
            ) : (
                <LaborReferralStatisticsTab />
            )}
        </div>
    )
}
