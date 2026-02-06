import React, { useState, useMemo, useRef, memo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import { useColumnVisibility } from '@/shared/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useNonMembers, useJoinedMembers } from './hooks'
import { Download, Search, Loader2, UserPlus, Trash2 } from 'lucide-react'
import type { EnrollmentMember } from './api'
import { deleteUnionMemberApi } from './api'
import EnrollUnionMemberDialog from './EnrollUnionMemberDialog'
import BulkEnrollDialog from './BulkEnrollDialog'
import EditUnionMemberDialog from './EditUnionMemberDialog'
import BulkEditDialog from './BulkEditDialog'
import BulkImportDialog from './BulkImportDialog'
import ListFilter from '@/shared/components/ListFilter'

const ITEMS_PER_PAGE = 50

const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return '-'
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
}

const EnrollmentPage = memo(function EnrollmentPage() {
    const { toast } = useToast()
    const { t } = useLanguage()
    const queryClient = useQueryClient()
    const [activeTab, setActiveTab] = useState<'non-members' | 'joined-members'>('non-members')
    const [nonMembersFetched, setNonMembersFetched] = useState(false)
    const [joinedMembersFetched, setJoinedMembersFetched] = useState(false)
    const shouldFetch = activeTab === 'non-members' ? nonMembersFetched : joinedMembersFetched
    const { data: nonMembers = [], isLoading: loadingNon, refetch: reloadNon } = useNonMembers(nonMembersFetched && activeTab === 'non-members')
    const { data: joinedMembers = [], isLoading: loadingJoined, refetch: reloadJoined } = useJoinedMembers(joinedMembersFetched && activeTab === 'joined-members')
    const gridRef = useRef<any>(null)
    const [nonMembersSearch, setNonMembersSearch] = useState({ input: '', text: '' })
    const [joinedMembersSearch, setJoinedMembersSearch] = useState({ input: '', text: '' })
    const searchInput = activeTab === 'non-members' ? nonMembersSearch.input : joinedMembersSearch.input
    const searchText = activeTab === 'non-members' ? nonMembersSearch.text : joinedMembersSearch.text
    const setSearchInput = (val: string) => {
        if (activeTab === 'non-members') {
            setNonMembersSearch(prev => ({ ...prev, input: val }))
        } else {
            setJoinedMembersSearch(prev => ({ ...prev, input: val }))
        }
    }
    const setSearchText = (val: string) => {
        if (activeTab === 'non-members') {
            setNonMembersSearch(prev => ({ ...prev, text: val }))
        } else {
            setJoinedMembersSearch(prev => ({ ...prev, text: val }))
        }
    }
    const [displayedData, setDisplayedData] = useState<EnrollmentMember[]>([])
    const [isExporting, setIsExporting] = useState(false)
    const workerRef = useRef<Worker | null>(null)
    const [showEnrollDialog, setShowEnrollDialog] = useState(false)
    const [selectedMember, setSelectedMember] = useState<EnrollmentMember | null>(null)
    const [selectedMembers, setSelectedMembers] = useState<EnrollmentMember[]>([])
    const [selectedCount, setSelectedCount] = useState(0)
    const [showBulkEnrollDialog, setShowBulkEnrollDialog] = useState(false)
    const [showBulkImportDialog, setShowBulkImportDialog] = useState(false)
    const gridApiRef = useRef<any>(null)
    const columnVisibility = useColumnVisibility({
        defaultVisibleColumns: ['person_Name', 'department_Current', 'person_ID', 'soQD', 'tenDT', 'nam', 'nu', 'birthday', 'staying_Address', 'staying_Address_F', 'cmnd', 'cccd', 'bank_Number', 'mobilephone_Number', 'dang', 'chucvu', 'chucVuCongDoan', 'ngayBoNhiem', 'hocVan', 'chuyenMon', 'chinhTri', 'date_Come_In', 'signed_Contract_Date', 'loaiHD', 'ngayVaoDoan', 'chuyenDen', 'chuyenDi', 'daThoiViec', 'date_Work_End', 'theDoan', 'theDang', 'ngayVaoDang', 'lyDoChuaKetNap']
    })

    // States for edit/delete in joined-members tab
    const [showEditDialog, setShowEditDialog] = useState(false)
    const [showBulkEditDialog, setShowBulkEditDialog] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [memberToDelete, setMemberToDelete] = useState<EnrollmentMember | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const isLoading = activeTab === 'non-members' ? loadingNon : loadingJoined
    const sourceData = activeTab === 'non-members' ? (nonMembers || []) : (joinedMembers || [])

    const filteredData = useMemo(() => {
        if (!shouldFetch) return []
        return sourceData.filter((item: EnrollmentMember) => {
            const search = searchText.toLowerCase()
            return (
                (item.person_ID || '').toLowerCase().includes(search) ||
                (item.person_Name || '').toLowerCase().includes(search) ||
                (item.cccd || '').toLowerCase().includes(search)
            )
        })
    }, [searchText, sourceData, shouldFetch])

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

    const handleSelectionChanged = (params: any) => {
        const selectedNodes = params.api.getSelectedNodes()
        const selectedData = selectedNodes.map((node: any) => node.data)
        setSelectedMembers(selectedData)
        setSelectedCount(selectedData.length)
    }

    const allColumns = useMemo<ColDef<EnrollmentMember>[]>(() => {
        const baseColumns: ColDef<EnrollmentMember>[] = []

        // Cột STT
        baseColumns.push({
            headerName: t.enrollment.columns.stt,
            width: 60,
            pinned: 'left',
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned',
            cellRenderer: (params: any) => (params.node?.rowIndex ?? -1) + 1
        })

        // Cột thêm từng người - chỉ hiện ở tab non-members
        if (activeTab === 'non-members') {
            baseColumns.push({
                headerName: t.enrollment.columns.add,
                width: 65,
                pinned: 'left',
                cellClass: 'ag-center-aligned',
                headerClass: 'ag-center-aligned',
                cellRenderer: () => (
                    <button
                        className="flex items-center justify-center w-full h-full text-blue-600 hover:text-blue-800 cursor-pointer"
                        title={t.enrollment.buttons.enroll}
                    >
                        <UserPlus className="w-4 h-4" />
                    </button>
                ),
                onCellClicked: (params: any) => {
                    setSelectedMember(params.data)
                    setShowEnrollDialog(true)
                }
            })
        } else {
            baseColumns.push({
                headerName: t.enrollment.columns.actions,
                width: 85,
                pinned: 'left',
                cellClass: 'ag-center-aligned',
                headerClass: 'ag-center-aligned',
                cellRenderer: (params: any) => {
                    // Check if member has resigned
                    const isResigned = params.data.daThoiViec === true || params.data.daThoiViec === 1;

                    return (
                        <div className="flex items-center justify-center gap-1 w-full h-full">
                            <button
                                className={`p-1 rounded cursor-pointer ${isResigned ? 'text-gray-400 bg-gray-100 cursor-not-allowed' : 'text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100'}`}
                                title={t.enrollment.buttons.edit}
                                onClick={(e) => {
                                    if (isResigned) return;
                                    e.stopPropagation()
                                    setSelectedMember(params.data)
                                    setShowEditDialog(true)
                                }}
                                disabled={isResigned}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </button>
                            <button
                                className={`p-1 rounded cursor-pointer ${isResigned ? 'text-gray-400 bg-gray-100 cursor-not-allowed' : 'text-red-600 hover:text-red-800 hover:bg-red-100'}`}
                                title={t.enrollment.buttons.delete}
                                onClick={(e) => {
                                    if (isResigned) return;
                                    e.stopPropagation()
                                    setMemberToDelete(params.data)
                                    setShowDeleteConfirm(true)
                                }}
                                disabled={isResigned}
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )
                }
            })
        }

        // Các cột thông tin
        baseColumns.push(
            { field: 'person_Name', headerName: t.enrollment.columns.fullName, width: 200, pinned: 'left', filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'department_Current', headerName: t.enrollment.columns.department, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'person_ID', headerName: t.enrollment.columns.personId, width: 120, pinned: 'left', filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'soQD', headerName: t.union.member.columns.decidedNumber, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'tenDT', headerName: t.enrollment.columns.religion, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'nam', headerName: t.enrollment.columns.male, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? '✕' : '', wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'nu', headerName: t.enrollment.columns.female, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? '✕' : '', wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'birthday', headerName: t.enrollment.columns.birthday, width: 130, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'staying_Address', headerName: t.enrollment.columns.permanentAddress, width: 250, filter: true, wrapHeaderText: true, autoHeaderHeight: true, valueFormatter: (params: any) => params.value || '-' },
            { field: 'staying_Address_F', headerName: t.enrollment.columns.permanentAddressFull || 'Permanent Address (Full)', width: 250, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'cmnd', headerName: t.enrollment.columns.cmnd, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'cccd', headerName: t.enrollment.columns.cccd, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'bank_Number', headerName: t.enrollment.columns.bankAccount, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'mobilephone_Number', headerName: t.enrollment.columns.mobile, width: 130, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'dang', headerName: t.enrollment.columns.party || 'Party', width: 100, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'chucvu', headerName: t.enrollment.columns.position, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'chucVuCongDoan', headerName: t.union.member.columns.chucVuDoan, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'ngayBoNhiem', headerName: t.union.member.columns.appoinmentDate, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'hocVan', headerName: t.enrollment.columns.education, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true, valueFormatter: (params: any) => params.value || '-' },
            { field: 'chuyenMon', headerName: t.enrollment.columns.major, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'chinhTri', headerName: t.enrollment.columns.politics, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true, valueFormatter: (params: any) => params.value || '-' },
            { field: 'date_Come_In', headerName: t.enrollment.columns.dateComeIn, width: 150, filter: ListFilter, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'signed_Contract_Date', headerName: t.union.member.columns.signContractDate, width: 150, filter: ListFilter, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'loaiHD', headerName: t.union.member.columns.contractName, width: 150, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'ngayVaoDoan', headerName: t.enrollment.columns.dateJoinUnion, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true, cellClass: 'text-green-600 font-medium', valueFormatter: (params: any) => formatDate(params.value) },
            { field: 'chuyenDen', headerName: t.union.member.columns.chuyenDen, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'chuyenDi', headerName: t.union.member.columns.chuyenDi, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'daThoiViec', headerName: t.union.member.columns.thoiViec, width: 120, filter: ListFilter, cellClass: 'ag-center-aligned', cellRenderer: (params: any) => <input type="checkbox" checked={params.value} disabled /> },
            { field: 'date_Work_End', headerName: t.union.member.columns.ngayThoiViec, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'theDoan', headerName: t.union.member.columns.theDoan, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'theDang', headerName: t.union.member.columns.theDang, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'ngayVaoDang', headerName: t.union.member.columns.ngayVaoDang, width: 150, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
            { field: 'lyDoChuaKetNap', headerName: t.enrollment.columns.reasonNotJoined, width: 200, filter: true, wrapHeaderText: true, autoHeaderHeight: true, cellClass: 'text-red-600 italic', valueFormatter: (params: any) => params.value || '-' }
        )
        return baseColumns
    }, [activeTab, t])

    const columns = useMemo<ColDef<EnrollmentMember>[]>(() => {
        return allColumns.map(col => ({
            ...col,
            hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
        }))
    }, [allColumns, columnVisibility.visibleColumns])

    const handleFilterInTable = () => {
        if (activeTab === 'non-members') {
            setNonMembersSearch(prev => ({ ...prev, text: prev.input }))
        } else {
            setJoinedMembersSearch(prev => ({ ...prev, text: prev.input }))
        }
    }

    const handleSearch = () => {
        if (activeTab === 'non-members') {
            setNonMembersFetched(true)
            setNonMembersSearch(prev => ({ ...prev, text: prev.input }))
            reloadNon()
        } else {
            setJoinedMembersFetched(true)
            setJoinedMembersSearch(prev => ({ ...prev, text: prev.input }))
            reloadJoined()
        }
    }
    const handleExportExcel = async () => {
        const dataToExport = displayedData.length > 0 ? displayedData : filteredData
        if (dataToExport.length === 0) {
            toast({ title: t.enrollment.messages.error, description: t.enrollment.messages.noData, variant: 'destructive' })
            return
        }
        setIsExporting(true)
        await new Promise(resolve => setTimeout(resolve, 0))
        try {
            // Thêm cột STT vào data
            const dataWithSTT = dataToExport.map((item, index) => ({
                stt: index + 1,
                ...item
            }))

            // Tạo cột STT đầu tiên
            const sttColumn = {
                field: 'stt',
                headerName: t.enrollment.columns.stt || 'STT',
                width: 50
            }

            const visibleCols = columns.filter(col => col.field && !col.hide)
            const columnsData = [
                sttColumn,
                ...visibleCols.map(col => ({
                    field: col.field,
                    headerName: col.headerName?.split('\n')[0] || col.field,
                    width: col.width || 100
                }))
            ]
            const savedConfig = useExcelConfigStore.getState().config || undefined
            const buffer = await exportToExcel(dataWithSTT, columnsData, 'Danh Sach', savedConfig)
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = activeTab === 'non-members' ? `DS_ChuaKetNap_${new Date().toISOString().split('T')[0]}.xlsx` : `DS_DaKetNap_${new Date().toISOString().split('T')[0]}.xlsx`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            window.URL.revokeObjectURL(url)
            toast({ title: t.enrollment.messages.success, description: t.enrollment.messages.exportSuccess, variant: 'success' })
        } catch (error) {
            toast({ title: t.enrollment.messages.error, description: t.enrollment.messages.exportFailed, variant: 'destructive' })
        } finally {
            setIsExporting(false)
        }
    }

    return (
        <>
            <style>
                {TABLE_HEADER_STYLE}
                {`
          .ag-header-cell-text {
            white-space: pre-line !important;
            line-height: 1.2 !important;
          }
        `}
            </style>

            {/* Loading Overlay - chỉ cho Export */}
            {isExporting && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">
                            {t.enrollment.buttons.exporting}
                        </span>
                    </div>
                </div>
            )}

            <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
                {/* Tabs giống unionCare */}
                <div className="relative mb-2 px-0.5">
                    <div className="flex gap-4 border-b-2 border-gray-200">
                        <button
                            onClick={() => setActiveTab('non-members')}
                            className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'non-members'
                                ? 'text-red-600'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <span className="flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                                {t.enrollment.tabs.nonMembers}
                            </span>
                            {activeTab === 'non-members' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('joined-members')}
                            className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'joined-members'
                                ? 'text-red-600'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <span className="flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                {t.enrollment.tabs.joinedMembers}
                            </span>
                            {activeTab === 'joined-members' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="flex justify-between items-center mb-1 pb-1 gap-2">
                    <div className="flex gap-1.5 items-center">
                        <ColumnSelector
                            columns={allColumns}
                            visibleColumns={columnVisibility.visibleColumns}
                            onToggleColumn={columnVisibility.toggleColumn}
                            showSidebar={columnVisibility.showColumnSidebar}
                            sidebarRef={columnVisibility.sidebarRef}
                            buttonRef={columnVisibility.buttonRef}
                            onToggleSidebar={columnVisibility.setShowColumnSidebar}
                        />
                        <input
                            type="text"
                            placeholder={t.enrollment.placeholders.search}
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault()
                                    handleFilterInTable()
                                }
                            }}
                            className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64"
                        />
                        <Button
                            onClick={handleSearch}
                            size="sm"
                            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
                        >
                            <Search className="h-3.5 w-3.5 mr-1" />
                            {t.enrollment.buttons.search}
                        </Button>
                    </div>
                    <div className="flex gap-1.5 items-center">
                        {selectedCount > 0 && activeTab === 'non-members' && (
                            <Button
                                onClick={() => setShowBulkEnrollDialog(true)}
                                size="sm"
                                className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                            >
                                <UserPlus className="h-3.5 w-3.5 mr-1" />
                                {t.enrollment.buttons.enroll} {selectedCount}
                            </Button>
                        )}
                        {activeTab === 'non-members' && (
                            <Button
                                onClick={() => setShowBulkImportDialog(true)}
                                size="sm"
                                className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
                            >
                                <UserPlus className="h-3.5 w-3.5 mr-1" />
                                {t.enrollment.buttons.importCard}
                            </Button>
                        )}
                        {selectedCount > 0 && activeTab === 'joined-members' && (
                            <>
                                <Button
                                    onClick={() => setShowBulkEditDialog(true)}
                                    size="sm"
                                    className="!px-2 !py-1 !h-8 !text-xs !bg-yellow-600 hover:!bg-yellow-700 !text-white"
                                >
                                    <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    {t.enrollment.buttons.edit} {selectedCount}
                                </Button>
                                <Button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    size="sm"
                                    className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
                                >
                                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                                    {t.enrollment.buttons.delete} {selectedCount}
                                </Button>
                            </>
                        )}
                        <Button
                            onClick={handleExportExcel}
                            size="sm"
                            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                            disabled={!shouldFetch || (filteredData.length === 0 && sourceData.length === 0) || isExporting}
                        >
                            <Download className="h-3.5 w-3.5 mr-1" />
                            {isExporting ? t.enrollment.buttons.exporting : t.enrollment.buttons.export}
                        </Button>
                    </div>
                </div>

                {shouldFetch && isLoading ? (
                    <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
                        <div className="flex items-center justify-center h-full text-gray-500">
                            <p>{t.enrollment.buttons.loading}</p>
                        </div>
                    </div>
                ) : (
                    <>
                        <StandardDataTable
                            key={`enrollment-table-${activeTab}`}
                            rowData={filteredData}
                            columnDefs={columns}
                            paginationPageSize={ITEMS_PER_PAGE}
                            emptyMessage={t.enrollment.buttons.pleaseClickSearch}
                            onFilterChanged={(data) => setDisplayedData(data)}
                            onGridReady={(params) => {
                                gridApiRef.current = params.api
                            }}
                            onSelectionChanged={handleSelectionChanged}
                            rowSelection={{
                                mode: 'multiRow',
                                checkboxes: true,
                                headerCheckbox: true,
                                enableClickSelection: false,
                                isRowSelectable: (node: any) => {
                                    const data = node.data;
                                    // Prevent selection if member has resigned
                                    return !(data.daThoiViec === true || data.daThoiViec === 1);
                                }
                            }}
                            selectionColumnDef={selectionColumnDef}
                        />
                        <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
                                <span className="text-xs font-bold text-gray-700">{t.enrollment.stats.totalMale}</span>
                                <span className="text-sm font-bold text-blue-600">
                                    {displayedData.length > 0
                                        ? displayedData.filter(item => item.nam).length.toLocaleString('vi-VN')
                                        : filteredData.filter(item => item.nam).length.toLocaleString('vi-VN')}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-pink-500">
                                <span className="text-xs font-bold text-gray-700">{t.enrollment.stats.totalFemale}</span>
                                <span className="text-sm font-bold text-pink-600">
                                    {displayedData.length > 0
                                        ? displayedData.filter(item => item.nu).length.toLocaleString('vi-VN')
                                        : filteredData.filter(item => item.nu).length.toLocaleString('vi-VN')}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-green-500">
                                <span className="text-xs font-bold text-gray-700">{t.enrollment.stats.total}</span>
                                <span className="text-sm font-bold text-green-600">
                                    {displayedData.length > 0
                                        ? displayedData.length.toLocaleString('vi-VN')
                                        : filteredData.length.toLocaleString('vi-VN')}
                                </span>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Dialog kết nạp đoàn viên */}
            <EnrollUnionMemberDialog
                open={showEnrollDialog}
                onOpenChange={setShowEnrollDialog}
                memberData={selectedMember}
                onSuccess={() => {
                    reloadNon()
                    setSelectedMember(null)
                }}
            />

            <BulkEnrollDialog
                open={showBulkEnrollDialog}
                onOpenChange={setShowBulkEnrollDialog}
                members={selectedMembers}
                onSuccess={() => {
                    reloadNon()
                    setSelectedMembers([])
                    setSelectedCount(0)
                    if (gridApiRef.current) {
                        gridApiRef.current.deselectAll()
                    }
                }}
            />

            <BulkImportDialog
                open={showBulkImportDialog}
                onOpenChange={setShowBulkImportDialog}
                onSuccess={() => {
                    reloadNon()
                }}
            />

            {/* Dialog chỉnh sửa đoàn viên */}
            <EditUnionMemberDialog
                open={showEditDialog}
                onOpenChange={setShowEditDialog}
                memberData={selectedMember}
                onSuccess={(updatedMember) => {
                    if (updatedMember) {
                        // Cập nhật lại dòng dữ liệu trong bảng UI ngay lập tức
                        if (gridApiRef.current) {
                            gridApiRef.current.applyTransaction({ update: [updatedMember] })
                        }

                        // Cập nhật React Query cache để dữ liệu đồng bộ
                        queryClient.setQueryData(['union-enrollment', 'joined-members'], (oldData: any[]) => {
                            if (!oldData) return [updatedMember]
                            return oldData.map(item =>
                                (item.person_ID === updatedMember.person_ID) ? updatedMember : item
                            )
                        })

                        setDisplayedData(prev => prev.map(item =>
                            (item.person_ID === updatedMember.person_ID) ? updatedMember : item
                        ))
                    } else {
                        reloadJoined()
                    }
                    setSelectedMember(null)
                }}
            />

            {/* Dialog chỉnh sửa hàng loạt */}
            <BulkEditDialog
                open={showBulkEditDialog}
                onOpenChange={setShowBulkEditDialog}
                members={selectedMembers}
                onSuccess={() => {
                    reloadJoined()
                    setSelectedMembers([])
                    setSelectedCount(0)
                    if (gridApiRef.current) {
                        gridApiRef.current.deselectAll()
                    }
                }}
            />

            {/* Dialog xác nhận xóa */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-4 w-96 shadow-lg">
                        <h2 className="text-sm font-bold mb-2 text-red-600">{t.enrollment.dialog.deleteConfirmTitle}</h2>
                        <p className="text-xs text-gray-600 mb-4">
                            {memberToDelete
                                ? t.enrollment.dialog.deleteMemberConfirm.replace('{name}', memberToDelete.person_Name)
                                : t.enrollment.dialog.deleteBulkConfirm.replace('{count}', String(selectedCount))
                            }
                        </p>
                        <div className="flex gap-2 justify-end">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    setShowDeleteConfirm(false)
                                    setMemberToDelete(null)
                                }}
                                disabled={isDeleting}
                            >
                                {t.enrollment.buttons.cancel}
                            </Button>
                            <Button
                                size="sm"
                                className="!bg-red-600 hover:!bg-red-700"
                                disabled={isDeleting}
                                onClick={async () => {
                                    setIsDeleting(true)
                                    try {
                                        const membersToDelete = memberToDelete ? [memberToDelete] : selectedMembers
                                        let successCount = 0
                                        let errorCount = 0
                                        for (const member of membersToDelete) {
                                            try {
                                                const serialKey = member.person_Serial_Key || member.person_ID || (member as any).personSerialKey
                                                await deleteUnionMemberApi(serialKey)
                                                successCount++
                                            } catch (e) {
                                                errorCount++
                                            }
                                        }
                                        if (successCount > 0) {
                                            toast({
                                                title: t.enrollment.messages.success,
                                                description: errorCount > 0
                                                    ? t.enrollment.messages.deletePartialSuccess.replace('{success}', String(successCount)).replace('{error}', String(errorCount))
                                                    : t.enrollment.messages.deleteSuccess.replace('{success}', String(successCount)),
                                                variant: successCount > 0 && errorCount === 0 ? 'success' : 'default'
                                            })
                                            reloadJoined()
                                        } else if (errorCount > 0) {
                                            toast({
                                                title: t.enrollment.messages.error,
                                                description: t.enrollment.messages.deleteFailed,
                                                variant: 'destructive'
                                            })
                                        }
                                    } catch (error: any) {
                                        toast({
                                            title: t.enrollment.messages.error,
                                            description: error.response?.data?.messageVi || t.enrollment.messages.deleteFailed,
                                            variant: 'destructive'
                                        })
                                    } finally {
                                        setIsDeleting(false)
                                        setShowDeleteConfirm(false)
                                        setMemberToDelete(null)
                                        setSelectedMembers([])
                                        setSelectedCount(0)
                                        if (gridApiRef.current) {
                                            gridApiRef.current.deselectAll()
                                        }
                                    }
                                }}
                            >
                                {isDeleting ? t.enrollment.buttons.deleting : t.enrollment.buttons.delete}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
})

export default EnrollmentPage
