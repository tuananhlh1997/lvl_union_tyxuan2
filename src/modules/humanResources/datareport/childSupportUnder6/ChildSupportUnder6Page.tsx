import { useState, useMemo, useEffect, useRef, useCallback, memo } from 'react'
import MonthlyTransferTab from './MonthlyTransferTab'
import ViewChildSupportUnder6Tab from './ViewChildSupportUnder6Tab'
import ChildSupportExpirationTab from './ChildSupportExpirationTab'
import { useChildSupportSearch } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { ChildSupportPersonInfo } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { Combobox } from '@/components/ui/combobox'
import { MonthPicker } from '@/components/ui/month_picker'
import UpdateChildSupportDialog from './UpdateChildSupportDialog'
import { Download, Search, User, Plus, Trash2, Loader2, AlertCircle, List, ArrowRightLeft, Pencil, Eye, Clock } from 'lucide-react'
import PersonInfoDialog from './PersonInfoDialog'
import AddChildSupportDialog from './AddChildSupportDialog'
import DeleteChildSupportDialog from './DeleteChildSupportDialog'
import NotDateBornBabyDialog from './NotDateBornBabyDialog'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50

const MemoizedStandardDataTable = memo(StandardDataTable)

export default function ChildSupportUnder6Page() {
    const { toast } = useToast()
    const searchMutation = useChildSupportSearch()
    const [isExporting, setIsExporting] = useState(false)
    const { data: permissions } = useCurrentUserPermissions('BC-TKTS-TCCND6T')
    const [filteredData, setFilteredData] = useState<ChildSupportPersonInfo[]>([])
    const [selectedMonth, setSelectedMonth] = useSessionStorage('childSupport_selectedMonth', new Date().toISOString().slice(0, 7))
    const [isMonthStr, setIsMonthStr] = useSessionStorage('childSupport_isMonth', 'true')
    const isMonth = isMonthStr === 'true'
    const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null)
    const [showPersonInfoDialog, setShowPersonInfoDialog] = useState(false)
    const [showAddDialog, setShowAddDialog] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [selectedDeleteItem, setSelectedDeleteItem] = useState<ChildSupportPersonInfo | null>(null)
    const [showUpdateDialog, setShowUpdateDialog] = useState(false)
    const [selectedUpdateItem, setSelectedUpdateItem] = useState<ChildSupportPersonInfo | null>(null)
    const [showNotDateBornDialog, setShowNotDateBornDialog] = useState(false)
    const [activeTab, setActiveTab] = useState<'list' | 'transfer' | 'view6' | 'expiration'>('list')
    const gridRef = useRef<any>(null)

    const columnVisibility = useColumnVisibility({
        defaultVisibleColumns: ['person_ID', 'person_Name', 'department_Current', 'factory', 'date_Born_Baby', 'tuoi', 'thangtuoi', 'expiration_Date', 'sotientc', 'nV_GIOITINH', 'socon', 'date_Come_In', 'start_Date', 'chK_SANHDOI', 'remark']
    })

    const canExport = permissions?.can_Export ?? false


    useEffect(() => {
        if (searchMutation.data?.data) {
            setFilteredData(searchMutation.data.data)
        }
    }, [searchMutation.data])

    const handleGridReady = useCallback((params: any) => {
        gridRef.current = params.api
    }, [])

    const handleSearch = async () => {
        if (isMonth && !selectedMonth) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng chọn tháng',
                variant: 'destructive',
            })
            return
        }

        try {
            const monthDate = selectedMonth ? new Date(selectedMonth + '-01') : new Date()
            await searchMutation.mutateAsync({
                month: monthDate.toISOString(),
                isMonth: isMonth,
            })
        } catch (err) {
            toast({
                title: 'Lỗi',
                description: 'Tìm kiếm thất bại',
                variant: 'destructive',
            })
        }
    }

    const handleExportExcel = async () => {
        if (filteredData.length === 0) {
            toast({
                title: 'Lỗi',
                description: 'Không có dữ liệu để xuất',
                variant: 'destructive',
            })
            return
        }

        setIsExporting(true)
        try {
            const dataWithSTT = filteredData.map((item, index) => ({
                stt: index + 1,
                ...item
            }))

            const columnsData = [
                { field: 'stt', headerName: 'STT', width: 60 },
                { field: 'person_ID', headerName: 'Mã NV', width: 100 },
                { field: 'person_Name', headerName: 'Họ Tên', width: 180 },
                { field: 'nV_GIOITINH', headerName: 'Giới Tính', width: 110 },
                { field: 'department_Current', headerName: 'Đơn Vị', width: 120 },
                { field: 'factory', headerName: 'Xưởng', width: 90 },
                { field: 'date_Born_Baby', headerName: 'Ngày Sinh Con', width: 130 },
                { field: 'tuoi', headerName: 'Tuổi', width: 90 },
                { field: 'thangtuoi', headerName: 'Tháng Tuổi', width: 120 },
                { field: 'socon', headerName: 'Số Con', width: 90 },
                { field: 'date_Come_In', headerName: 'Ngày Vào', width: 120 },
                { field: 'start_Date', headerName: 'Ngày Ký HĐ', width: 120 },
                { field: 'expiration_Date', headerName: 'Ngày Hết Hạn', width: 130 },
                { field: 'sotientc', headerName: 'Số Tiền TC', width: 120 },
                { field: 'thangnam', headerName: 'Tháng/Năm', width: 100 },
                { field: 'ngay', headerName: 'Ngày', width: 70 },
                { field: 'chK_SANHDOI', headerName: 'Sinh Đôi', width: 100 },
                { field: 'remark', headerName: 'Ghi Chú', width: 150 },
            ]

            const savedConfig = useExcelConfigStore.getState().config
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Trợ Cấp Con Dưới 6 Tuổi', {
                ...savedConfig,
                sheetName: 'Trợ Cấp Con Dưới 6 Tuổi',
                checkmarkFields: ['chK_SANHDOI'],
                dateFields: ['date_Born_Baby', 'date_Come_In', 'start_Date', 'expiration_Date'],
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = `Tro_Cap_Con_Duoi_6_Tuoi_${new Date().toISOString().slice(0, 10)}.xlsx`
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

    const handleViewPersonInfo = (item: ChildSupportPersonInfo) => {
        setSelectedPersonId(item.person_ID)
        setShowPersonInfoDialog(true)
    }

    const handleDelete = (item: ChildSupportPersonInfo) => {
        setSelectedDeleteItem(item)
        setShowDeleteDialog(true)
    }

    const handleUpdate = (item: ChildSupportPersonInfo) => {
        setSelectedUpdateItem(item)
        setShowUpdateDialog(true)
    }

    const handleDeleteSuccess = (deletedItem: ChildSupportPersonInfo) => {
        setFilteredData(prev => prev.filter(d =>
            !(d.person_ID === deletedItem.person_ID && d.date_Born_Baby === deletedItem.date_Born_Baby)
        ))
        // Update Grid Row
        if (gridRef.current) {
            const rowDataToDelete = [deletedItem] // AG Grid needs object reference or id
            // However, applyTransaction delete works best with rowData reference or getRowNode
            // Since we have the item from the row, it might work if the object reference is same.
            // If not, we might need a custom ID strategy. 
            // StandardDataTable usually doesn't set ID. 
            // But let's try passing the deletedItem directly.
            gridRef.current.applyTransaction({ remove: [deletedItem] })
        }
    }

    const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
    }

    const formatMoney = (value: number) => {
        return new Intl.NumberFormat('en-US').format(value)
    }

    const ColumnHeaderComponent = () => (
        <div className="flex items-center justify-center w-full h-full px-1">
            <span className="text-xs font-bold">Thao tác</span>
        </div>
    )

    const columns: ColDef[] = useMemo(() => [
        {
            headerName: 'STT',
            width: 60,
            pinned: 'left',
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            valueGetter: (params: any) => {
                return params.node.rowIndex + 1;
            },
            sortable: false,
            filter: false
        },
        {
            headerComponent: ColumnHeaderComponent,
            width: 130,
            pinned: 'left',
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            cellRenderer: (params: any) => (
                <div className="flex gap-1 justify-center items-center">
                    <button
                        onClick={() => handleUpdate(params.data)}
                        className="p-1 rounded hover:bg-green-100"
                        title="Sửa trợ cấp"
                    >
                        <Pencil className="w-4 h-4 text-green-600" />
                    </button>
                    <button
                        onClick={() => handleViewPersonInfo(params.data)}
                        className="p-1 rounded hover:bg-blue-100"
                        title="Xem thông tin"
                    >
                        <User className="w-4 h-4 text-blue-600" />
                    </button>
                    <button
                        onClick={() => handleDelete(params.data)}
                        className="p-1 rounded hover:bg-red-100"
                        title="Xóa trợ cấp"
                    >
                        <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                </div>
            ),
        },
        { field: 'person_ID', headerName: 'Mã NV', width: 100, filter: true, pinned: 'left' },
        { field: 'person_Name', headerName: 'Họ Tên', width: 180, filter: true },
        { field: 'nV_GIOITINH', headerName: 'Giới Tính', width: 110, filter: true },
        { field: 'department_Current', headerName: 'Đơn Vị', width: 120, filter: true },
        { field: 'factory', headerName: 'Xưởng', width: 90, filter: true },
        {
            field: 'date_Born_Baby',
            headerName: 'Ngày Sinh Con',
            width: 130,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            field: 'tuoi',
            headerName: 'Tuổi',
            width: 90,
            filter: true,
            valueFormatter: (params) => params.value === 0 ? '' : params.value
        },
        {
            field: 'thangtuoi',
            headerName: 'Tháng Tuổi',
            width: 120,
            filter: true,
            valueFormatter: (params) => params.value === 0 ? '' : params.value
        },
        {
            field: 'socon',
            headerName: 'Số Con',
            width: 90,
            filter: true,
            valueFormatter: (params) => params.value === 0 ? '' : params.value
        },
        {
            field: 'date_Come_In',
            headerName: 'Ngày Vào',
            width: 120,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            field: 'start_Date',
            headerName: 'Ngày Ký HĐ',
            width: 120,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            field: 'expiration_Date',
            headerName: 'Ngày Hết Hạn',
            width: 130,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            field: 'sotientc',
            headerName: 'Số Tiền TC',
            width: 120,
            filter: true,
            cellClass: 'ag-center-aligned',
            valueFormatter: (params) => formatMoney(params.value)
        },
        { field: 'thangnam', headerName: 'Tháng/Năm', width: 100, filter: true },
        { field: 'ngay', headerName: 'Ngày', width: 70, filter: true },
        {
            field: 'chK_SANHDOI',
            headerName: 'Sinh Đôi',
            width: 100,
            filter: true,
            cellClass: 'ag-center-aligned',
            cellRenderer: (params: any) => (
                <div className="flex items-center justify-center w-full h-full">
                    <input
                        type="checkbox"
                        checked={params.value}
                        disabled
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-100"
                        style={{ accentColor: '#2563eb' }}
                    />
                </div>
            )
        },
        { field: 'remark', headerName: 'Ghi Chú', width: 150, filter: true },
    ], [])

    const visibleColumns = useMemo(() => {
        return columns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))
    }, [columns, columnVisibility.visibleColumns])

    return (
        <div className="h-full p-2 bg-white flex flex-col relative">
            <style>{TABLE_HEADER_STYLE}</style>

            <div className="relative mb-2 px-0.5">
                <div className="flex gap-4 border-b-2 border-gray-200">
                    <button
                        onClick={() => setActiveTab("list")}
                        className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === "list"
                            ? "text-blue-600"
                            : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <span className="flex items-center gap-1.5">
                            <List className="w-3.5 h-3.5" />
                            Danh sách trợ cấp
                        </span>
                        {activeTab === "list" && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab("transfer")}
                        className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === "transfer"
                            ? "text-blue-600"
                            : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <span className="flex items-center gap-1.5">
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                            Chuyển trợ cấp từng tháng
                        </span>
                        {activeTab === "transfer" && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab("view6")}
                        className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === "view6"
                            ? "text-blue-600"
                            : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <span className="flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5" />
                            Xem trợ cấp con 6 tuổi
                        </span>
                        {activeTab === "view6" && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab("expiration")}
                        className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === "expiration"
                            ? "text-blue-600"
                            : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            Xem hết hạn trợ cấp
                        </span>
                        {activeTab === "expiration" && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
                        )}
                    </button>
                </div>
            </div>

            {activeTab === 'list' ? (
                <>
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
                                disabled={filteredData.length === 0}
                            />

                            <div className="flex gap-1.5 items-center">
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-gray-300 bg-gray-50 h-8">
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                            type="radio"
                                            checked={isMonth}
                                            onChange={() => setIsMonthStr('true')}
                                            className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                        />
                                        <span className="text-xs font-medium text-gray-700">Theo tháng</span>
                                    </label>
                                    <div className="w-px h-4 bg-gray-300"></div>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                            type="radio"
                                            checked={!isMonth}
                                            onChange={() => setIsMonthStr('false')}
                                            className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                        />
                                        <span className="text-xs font-medium text-gray-700">Tất cả</span>
                                    </label>
                                </div>

                                {isMonth && (
                                    <div className="w-36">
                                        <MonthPicker
                                            value={selectedMonth}
                                            onValueChange={setSelectedMonth}
                                            placeholder="Chọn tháng..."
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                )}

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
                                onClick={() => setShowNotDateBornDialog(true)}
                                size="sm"
                                className="!px-2 !py-1 !h-8 !text-xs !bg-orange-500 hover:!bg-orange-600 !text-white"
                            >
                                <AlertCircle className="h-3.5 w-3.5 mr-1" />
                                Chưa sinh con
                            </Button>
                            <Button
                                onClick={() => setShowAddDialog(true)}
                                size="sm"
                                className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                            >
                                <Plus className="h-3.5 w-3.5 mr-1" />
                                Thêm mới
                            </Button>
                            {canExport && (
                                <Button
                                    onClick={handleExportExcel}
                                    size="sm"
                                    className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                                    disabled={filteredData.length === 0 || isExporting}
                                >
                                    <Download className="h-3.5 w-3.5 mr-1" />
                                    {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
                                </Button>
                            )}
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

                    <div className="flex-1 min-h-0 border rounded-lg overflow-hidden bg-white relative flex flex-col">
                        {searchMutation.isPending && !filteredData.length ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                            </div>
                        ) : null}

                        <MemoizedStandardDataTable
                            rowData={filteredData}
                            columnDefs={visibleColumns}
                            paginationPageSize={ITEMS_PER_PAGE}
                            onGridReady={handleGridReady}
                            getRowId={(params: any) => `${params.data.person_ID}_${params.data.date_Born_Baby || ''}`}
                        />

                        {selectedPersonId && (
                            <PersonInfoDialog
                                open={showPersonInfoDialog}
                                onOpenChange={setShowPersonInfoDialog}
                                personId={selectedPersonId}
                            />
                        )}

                        <AddChildSupportDialog
                            open={showAddDialog}
                            onOpenChange={setShowAddDialog}
                            onSuccess={(newItem: ChildSupportPersonInfo) => {
                                if (newItem) {
                                    // Update local cache
                                    setFilteredData(prev => [newItem, ...prev])
                                    // Update Grid
                                    if (gridRef.current) {
                                        gridRef.current.applyTransaction({ add: [newItem], addIndex: 0 })
                                    }
                                } else {
                                    handleSearch()
                                }
                                setShowAddDialog(false)
                            }}
                        />

                        <DeleteChildSupportDialog
                            open={showDeleteDialog}
                            onOpenChange={setShowDeleteDialog}
                            data={selectedDeleteItem}
                            onSuccess={(item) => handleDeleteSuccess(item)}
                        />

                        <UpdateChildSupportDialog
                            open={showUpdateDialog}
                            onOpenChange={setShowUpdateDialog}
                            item={selectedUpdateItem}
                            onSuccess={(updatedItem: ChildSupportPersonInfo) => {
                                if (updatedItem && selectedUpdateItem) {
                                    // Update local cache
                                    setFilteredData(prev => prev.map(item =>
                                        (item.person_ID === selectedUpdateItem!.person_ID && item.date_Born_Baby === selectedUpdateItem!.date_Born_Baby)
                                            ? updatedItem
                                            : item
                                    ))

                                    // Update Grid
                                    if (gridRef.current) {
                                        const oldId = `${selectedUpdateItem!.person_ID}_${selectedUpdateItem!.date_Born_Baby || ''}`
                                        const newId = `${updatedItem.person_ID}_${updatedItem.date_Born_Baby || ''}`

                                        if (oldId === newId) {
                                            gridRef.current.applyTransaction({ update: [updatedItem] })
                                        } else {
                                            const oldNode = gridRef.current.getRowNode(oldId)
                                            const rowIndex = oldNode ? oldNode.rowIndex : 0

                                            gridRef.current.applyTransaction({
                                                remove: [selectedUpdateItem],
                                                add: [updatedItem],
                                                addIndex: rowIndex
                                            })
                                        }
                                    }
                                } else {
                                    handleSearch()
                                }
                                setShowUpdateDialog(false)
                            }}
                        />

                        <NotDateBornBabyDialog
                            open={showNotDateBornDialog}
                            onOpenChange={setShowNotDateBornDialog}
                        />
                    </div>
                </>
            ) : activeTab === 'transfer' ? (
                <MonthlyTransferTab />
            ) : activeTab === 'view6' ? (
                <ViewChildSupportUnder6Tab />
            ) : (
                <ChildSupportExpirationTab />
            )}
        </div>
    )
}
