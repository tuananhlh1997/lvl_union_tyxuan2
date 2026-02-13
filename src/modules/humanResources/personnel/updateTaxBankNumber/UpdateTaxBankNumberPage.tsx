import { useState, useMemo, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Search, Loader2, Download, FileDown, Upload } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { Input } from '@/components/ui/input'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { useSearchUpdateTaxBankNumber, useImportExcelSTK, useImportExcelMST } from './hooks'
import { type UpdateTaxBankNumberItem, downloadTemplateSTK, downloadTemplateMST } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import UpdateTaxBankDialog from './UpdateTaxBankDialog'

const ITEMS_PER_PAGE = 50

export default function UpdateTaxBankNumberPage() {
    const { toast } = useToast()
    const searchMutation = useSearchUpdateTaxBankNumber()
    const importSTKMutation = useImportExcelSTK()
    const importMSTMutation = useImportExcelMST()
    const [data, setData] = useState<UpdateTaxBankNumberItem[]>([])
    const [keyword, setKeyword] = useState('')
    const [isExporting, setIsExporting] = useState(false)
    const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false)
    const [showEditDialog, setShowEditDialog] = useState(false)
    const [selectedItem, setSelectedItem] = useState<UpdateTaxBankNumberItem | null>(null)
    const gridApiRef = useRef<any>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const fileInputMSTRef = useRef<HTMLInputElement>(null)

    const handleEdit = (item: UpdateTaxBankNumberItem) => {
        setSelectedItem(item)
        setShowEditDialog(true)
    }

    const startDownload = (blob: Blob, fileName: string) => {
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', fileName)
        document.body.appendChild(link)
        link.click()
        link.parentNode?.removeChild(link)
        window.URL.revokeObjectURL(url)
    }

    const handleDownloadTemplateSTK = async () => {
        setIsDownloadingTemplate(true)
        try {
            const blob = await downloadTemplateSTK()
            startDownload(blob, 'Template_CapNhat_STK.xlsx')
            toast({
                title: 'Thành công',
                description: 'Tải mẫu STK thành công',
                variant: 'success',
            })
        } catch (error) {
            toast({
                title: 'Lỗi',
                description: 'Tải mẫu STK thất bại',
                variant: 'destructive',
            })
        } finally {
            setIsDownloadingTemplate(false)
        }
    }

    const handleDownloadTemplateMST = async () => {
        setIsDownloadingTemplate(true)
        try {
            const blob = await downloadTemplateMST()
            startDownload(blob, 'Template_CapNhat_MST.xlsx')
            toast({
                title: 'Thành công',
                description: 'Tải mẫu MST thành công',
                variant: 'success',
            })
        } catch (error) {
            toast({
                title: 'Lỗi',
                description: 'Tải mẫu MST thất bại',
                variant: 'destructive',
            })
        } finally {
            setIsDownloadingTemplate(false)
        }
    }

    const handleImportSTKClick = () => {
        fileInputRef.current?.click()
    }

    const handleImportMSTClick = () => {
        fileInputMSTRef.current?.click()
    }

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        try {
            const result = await importSTKMutation.mutateAsync(file)
            toast({
                title: 'Thành công',
                description: 'Import dữ liệu STK thành công',
                variant: 'success',
            })

            console.log('STK Import Result:', result)

            // Extract updated data from response
            let updatedList: UpdateTaxBankNumberItem[] = []
            if (Array.isArray(result)) {
                updatedList = result
            } else if (result?.data && Array.isArray(result.data)) {
                updatedList = result.data
            } else if (result?.data?.data && Array.isArray(result.data.data)) {
                updatedList = result.data.data
            }

            console.log('STK Updated List:', updatedList)

            if (updatedList.length > 0) {
                // Update local state by merging matched items or appending new ones
                setData(prev => {
                    // If no data currently, just use the imported list
                    if (prev.length === 0) {
                        return updatedList
                    }

                    const newData = [...prev]
                    updatedList.forEach(newItem => {
                        const index = newData.findIndex(item => String(item.person_id) === String(newItem.person_id))
                        if (index !== -1) {
                            // Only update fields that have values to avoid overwriting existing data with null/undefined
                            const cleanNewItem = Object.fromEntries(
                                Object.entries(newItem).filter(([_, v]) => v !== null && v !== undefined && v !== '')
                            ) as Partial<UpdateTaxBankNumberItem>

                            newData[index] = { ...newData[index], ...cleanNewItem }
                        } else {
                            // If not found in current list, append it
                            newData.push(newItem)
                        }
                    })
                    return newData
                })
            }

        } catch (error: any) {
            toast({
                title: 'Lỗi',
                description: error?.message || 'Import dữ liệu thất bại',
                variant: 'destructive',
            })
        } finally {
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    const handleFileMSTChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        try {
            const result = await importMSTMutation.mutateAsync(file)
            toast({
                title: 'Thành công',
                description: 'Import dữ liệu MST thành công',
                variant: 'success',
            })

            // Extract updated data from response
            let updatedList: UpdateTaxBankNumberItem[] = []
            if (Array.isArray(result)) {
                updatedList = result
            } else if (result?.data && Array.isArray(result.data)) {
                updatedList = result.data
            } else if (result?.data?.data && Array.isArray(result.data.data)) {
                updatedList = result.data.data
            }

            if (updatedList.length > 0) {
                // Update local state by merging matched items or appending new ones
                setData(prev => {
                    // If no data currently, just use the imported list
                    if (prev.length === 0) {
                        return updatedList
                    }

                    const newData = [...prev]
                    updatedList.forEach(newItem => {
                        const index = newData.findIndex(item => String(item.person_id) === String(newItem.person_id))
                        if (index !== -1) {
                            // Only update fields that have values to avoid overwriting existing data with null/undefined
                            const cleanNewItem = Object.fromEntries(
                                Object.entries(newItem).filter(([_, v]) => v !== null && v !== undefined && v !== '')
                            ) as Partial<UpdateTaxBankNumberItem>

                            newData[index] = { ...newData[index], ...cleanNewItem }
                        } else {
                            // If not found in current list, append it
                            newData.push(newItem)
                        }
                    })
                    return newData
                })
            }

        } catch (error: any) {
            toast({
                title: 'Lỗi',
                description: error?.message || 'Import dữ liệu thất bại',
                variant: 'destructive',
            })
        } finally {
            // Reset file input
            if (fileInputMSTRef.current) {
                fileInputMSTRef.current.value = ''
            }
        }
    }

    const ColumnHeaderComponent = () => (
        <div className="flex items-center justify-center w-full h-full px-1">
            <span className="text-xs font-bold">Thao tác</span>
        </div>
    )

    const formatDate = (dateString: string | null) => {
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
            headerComponent: ColumnHeaderComponent,
            width: 100,
            pinned: 'left',
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            cellRenderer: (params: any) => (
                <div className="flex gap-1 justify-center items-center">
                    <button
                        onClick={() => handleEdit(params.data)}
                        className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Sửa"
                    >
                        <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                </div>
            )
        },
        { field: 'person_id', headerName: 'Mã NV', width: 100, pinned: 'left', filter: true },
        { field: 'person_name', headerName: 'Họ Tên', width: 220, pinned: 'left', filter: true },
        { field: 'department_Current', headerName: 'Đơn Vị', width: 200, filter: true },
        {
            field: 'date_Come_In',
            headerName: 'Ngày Vào',
            width: 120,
            filter: true,
            valueFormatter: (params) => formatDate(params.value)
        },
        { field: 'tax_code', headerName: 'Mã Số Thuế', width: 150, filter: true },
        { field: 'bank_number', headerName: 'Số Tài Khoản', width: 150, filter: true },
        { field: 'cccd', headerName: 'CCCD', width: 150, filter: true },
        { field: 'identification', headerName: 'Số định danh', width: 150, filter: true },
        { field: 'id', headerName: 'CMND', width: 150, filter: true },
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
        if (!keyword) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng nhập từ khóa tìm kiếm',
                variant: 'destructive',
            })
            return
        }

        try {
            const result = await searchMutation.mutateAsync({
                keyword: keyword // Pass keyword/ID to API
            })

            let finalData: UpdateTaxBankNumberItem[] = []
            if (Array.isArray(result)) {
                finalData = result
            } else if ((result as any).data && Array.isArray((result as any).data)) {
                finalData = (result as any).data
            }

            setData(finalData)
        } catch (err: any) {
            const errorMsg = err?.response?.data?.message || 'Có lỗi xảy ra khi tải dữ liệu'
            toast({
                title: 'Lỗi',
                description: errorMsg,
                variant: 'destructive',
            })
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

            const columnsData = columns.filter(c => c.field !== undefined && c.headerName !== 'STT' && c.headerName !== 'Thao tác').map(c => ({
                field: c.field!,
                headerName: c.headerName || '',
                width: c.width || 100
            }))

            columnsData.unshift({ field: 'stt', headerName: 'STT', width: 50 })

            const savedConfig = useExcelConfigStore.getState().config
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Update_Tax_Bank_Number_List', {
                ...savedConfig,
                sheetName: 'Danh sách cập nhật MST STK',
            })

            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            const timestamp = new Date().toISOString().slice(0, 10)
            link.href = url
            link.download = `DS_Cap_Nhat_MST_STK_${timestamp}.xlsx`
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

    const handleEditSuccess = (updatedItem: UpdateTaxBankNumberItem) => {
        if (gridApiRef.current) {
            gridApiRef.current.applyTransaction({ update: [updatedItem] })
        }
        setData(prev => prev.map(row => row.id === updatedItem.id ? updatedItem : row))
    }

    const visibleColumns = useMemo(() => {
        return columns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))
    }, [columns, columnVisibility.visibleColumns])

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
                        <div className="w-48">
                            <Input
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                placeholder="Nhập CCCD/CMND..."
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
                        onClick={handleDownloadTemplateSTK}
                        size="sm"
                        variant="outline"
                        className="!px-2 !py-1 !h-8 !text-xs !border-purple-600 !text-purple-600 hover:!bg-purple-50"
                        disabled={isDownloadingTemplate}
                    >
                        <FileDown className="h-3.5 w-3.5 mr-1" />
                        Mẫu STK
                    </Button>
                    <Button
                        onClick={handleDownloadTemplateMST}
                        size="sm"
                        variant="outline"
                        className="!px-2 !py-1 !h-8 !text-xs !border-orange-600 !text-orange-600 hover:!bg-orange-50"
                        disabled={isDownloadingTemplate}
                    >
                        <FileDown className="h-3.5 w-3.5 mr-1" />
                        Mẫu MST
                    </Button>

                    <Button
                        onClick={handleImportSTKClick}
                        size="sm"
                        variant="outline"
                        className="!px-2 !py-1 !h-8 !text-xs !border-blue-600 !text-blue-600 hover:!bg-blue-50"
                        disabled={importSTKMutation.isPending}
                    >
                        {importSTKMutation.isPending ? (
                            <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                        ) : (
                            <Upload className="h-3.5 w-3.5 mr-1" />
                        )}
                        Import STK
                    </Button>

                    <Button
                        onClick={handleImportMSTClick}
                        size="sm"
                        variant="outline"
                        className="!px-2 !py-1 !h-8 !text-xs !border-teal-600 !text-teal-600 hover:!bg-teal-50"
                        disabled={importMSTMutation.isPending}
                    >
                        {importMSTMutation.isPending ? (
                            <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                        ) : (
                            <Upload className="h-3.5 w-3.5 mr-1" />
                        )}
                        Import MST
                    </Button>

                    <Button
                        onClick={handleExportExcel}
                        size="sm"
                        className="!px-3 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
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
                    getRowId={(params) => params.data.person_id}
                />
            </div>

            {/* Hidden File Input STK */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
            />

            {/* Hidden File Input MST */}
            <input
                type="file"
                ref={fileInputMSTRef}
                className="hidden"
                accept=".xlsx, .xls"
                onChange={handleFileMSTChange}
            />

            {/* Edit Dialog */}
            {selectedItem && (
                <UpdateTaxBankDialog
                    open={showEditDialog}
                    onOpenChange={setShowEditDialog}
                    item={selectedItem}
                    onSuccess={handleEditSuccess}
                />
            )}
        </div>
    )
}
