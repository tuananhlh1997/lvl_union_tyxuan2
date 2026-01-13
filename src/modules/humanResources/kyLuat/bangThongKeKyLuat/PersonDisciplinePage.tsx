import React, { useState, useEffect, useMemo, useRef } from "react"
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type PersonDiscipline } from "./api"
import { Button } from "@/components/ui/button"
import type { ColDef } from "ag-grid-community"
import { useToast } from "@/components/ui/use-toast"
import { StandardDataTable, ColumnSelector, DateRangeFilter, TABLE_HEADER_STYLE } from "@/shared/components"
import { useColumnVisibility } from "@/shared/hooks"
import {
  useSearchPersonDiscipline,
  useExportPersonDisciplineExcel,
} from "./hooks"
import { useCurrentUserPermissions } from "@/modules/system/permission/hooks"
import AddPersonDisciplineDialog from "./AddPersonDisciplineDialog"
import EditPersonDisciplineDialog from "./EditPersonDisciplineDialog"
import DeletePersonDisciplineDialog from "./DeletePersonDisciplineDialog"
import DetailedStatisticsTab from "./DetailedStatisticsTab"

const ITEMS_PER_PAGE = 50

export default function PersonDisciplinePage() {
  const { toast } = useToast()
  const searchMutation = useSearchPersonDiscipline()
  const exportMutation = useExportPersonDisciplineExcel()
  const { data: permissions } = useCurrentUserPermissions("NS-KLLD-BTKL")
  const [activeTab, setActiveTab] = useState<"search" | "statistics">("search")
  const [fromDate, setFromDate] = useSessionStorage('personDiscipline_fromDate', '')
  const [toDate, setToDate] = useSessionStorage('personDiscipline_toDate', '')
  const [searchText, setSearchText] = useSessionStorage('personDiscipline_searchText', '')
  const [getAll, setGetAll] = useSessionStorage('personDiscipline_getAll', 'true')
  const [personDisciplines, setPersonDisciplines] = useState<PersonDiscipline[]>([])
  const [filteredData, setFilteredData] = useState<PersonDiscipline[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<PersonDiscipline | null>(null)
  const [filterTamHoan, setFilterTamHoan] = useState<boolean | null>(null)
  const gridApiRef = React.useRef<any>(null)

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ["sothe", "hoten", "donvicu", "donvi", "xuong", "soqd", "hinhthuckl", "nguyennhankl", "ngaybdkl", "ngayktkl", "ngaybdthihanhkl", "ngayktthihanhkl", "lydo", "lydotw", "hinhthuccachchuc", "hinhthuccachchuctw", "viphamnqld", "viphamnqldtw", "iS_TAMHOAN", "ngaybdtamhoan", "ngaykttamhoan"]
  })

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  useEffect(() => {
    if (!fromDate || !toDate) {
      const today = new Date()
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      
      if (!fromDate) setFromDate(firstDay.toISOString().split('T')[0])
      if (!toDate) setToDate(lastDay.toISOString().split('T')[0])
    }
  }, [])

  useEffect(() => {
    const filtered = personDisciplines.filter(item => {
      const search = searchText.toLowerCase()
      const matchesSearch = (
        item.sothe.toLowerCase().includes(search) ||
        item.hoten.toLowerCase().includes(search) ||
        item.donvi.toLowerCase().includes(search) ||
        item.soqd.toLowerCase().includes(search)
      )
      if (filterTamHoan === null) return matchesSearch
      const matchesTamHoan = filterTamHoan ? item.iS_TAMHOAN === "True" : item.iS_TAMHOAN !== "True"
      return matchesSearch && matchesTamHoan
    })
    setFilteredData(filtered)
    setCurrentPage(1)
  }, [searchText, personDisciplines, filterTamHoan])

  const handleRefreshData = async () => {
    try {
      const response = await searchMutation.mutateAsync({
        fromDate: fromDate || "2000-01-01",
        toDate: toDate || "2099-12-31",
        getAll: getAll === 'true',
      })
      setPersonDisciplines(response.data || [])
    } catch (err) {
      // Silent fail
    }
  }

  const handleSearch = async () => {
    if (getAll !== 'true' && (!fromDate || !toDate)) {
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn ngày bắt đầu và ngày kết thúc",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await searchMutation.mutateAsync({
        fromDate: fromDate || "2000-01-01",
        toDate: toDate || "2099-12-31",
        getAll: getAll === 'true',
      })
      setPersonDisciplines(response.data || [])
      setCurrentPage(1)
    } catch (err) {
      toast({
        title: "Lỗi",
        description: "Tìm kiếm thất bại",
        variant: "destructive",
      })
    }
  }

  const handleExportExcel = async () => {
    if (personDisciplines.length === 0) {
      toast({
        title: "Lỗi",
        description: "Không có dữ liệu để xuất",
        variant: "destructive",
      })
      return
    }

    try {
      await exportMutation.mutateAsync(personDisciplines)
      toast({
        title: "Thành công",
        description: "Xuất Excel thành công",
        variant: "success",
      })
    } catch (err) {
      toast({
        title: "Lỗi",
        description: "Xuất Excel thất bại",
        variant: "destructive",
      })
    }
  }

  const handleDelete = (item: PersonDiscipline) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
  }

  const dateFilterParams = {
    suppressAndOrCondition: true,
    defaultOption: 'equals',
    inRangeInclusive: true,
    comparator: (filterLocalDateAtMidnight: Date, cellValue: string) => {
      if (cellValue == null) return -1
      const dateParts = cellValue.split('/')
      const cellDate = new Date(Number(dateParts[2]), Number(dateParts[1]) - 1, Number(dateParts[0]))
      if (filterLocalDateAtMidnight.getTime() === cellDate.getTime()) return 0
      if (cellDate < filterLocalDateAtMidnight) return -1
      if (cellDate > filterLocalDateAtMidnight) return 1
      return 0
    },
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">Thao tác</span>
    </div>
  )

  const columns: ColDef<PersonDiscipline>[] = useMemo(() => {
    const baseCols: ColDef<PersonDiscipline>[] = [
      {
        headerComponent: ColumnHeaderComponent,
        width: 100,
        pinned: "left",
        cellClass: "ag-center-aligned",
        headerClass: "ag-center-aligned",
        cellRenderer: (params: any) => (
          <div className="flex gap-1 justify-center items-center">
            <button onClick={() => { setSelectedItem(params.data); setShowEditModal(true); }} disabled={!canEdit} className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Sửa">
              <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </button>
            <button onClick={() => handleDelete(params.data)} disabled={!canDelete} className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Xóa">
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        ),
      },
      { field: "sothe", headerName: "Số thẻ", width: 100, pinned: "left", cellClass: "ag-center-aligned", headerClass: "ag-center-aligned", filter: true },
      { field: "hoten", headerName: "Họ tên", width: 180, pinned: "left", filter: true },
      { field: "donvicu", headerName: "Đơn vị cũ", width: 110, pinned: "left", filter: true },
      { field: "donvi", headerName: "Đơn vị", width: 110, pinned: "left", filter: true },
      { field: "xuong", headerName: "Xưởng", width: 100, pinned: "left", filter: true },
      { field: "soqd", headerName: "Số QĐ", width: 110, pinned: "left", filter: true },
      { field: "hinhthuckl", headerName: "Hình thức KL", width: 130, filter: true },
      { field: "nguyennhankl", headerName: "Nguyên nhân KL", width: 160, filter: true },
      { field: "ngaybdkl", headerName: "Ngày BD KL", width: 110, filter: "agDateColumnFilter", filterParams: dateFilterParams, valueFormatter: (params: any) => formatDate(params.value), valueParser: (params: any) => params.newValue },
      { field: "ngayktkl", headerName: "Ngày KT KL", width: 110, filter: "agDateColumnFilter", filterParams: dateFilterParams, valueFormatter: (params: any) => formatDate(params.value), valueParser: (params: any) => params.newValue },
      { field: "ngaybdthihanhkl", headerName: "Ngày BD thi hành KL", width: 140, filter: "agDateColumnFilter", filterParams: dateFilterParams, valueFormatter: (params: any) => formatDate(params.value), valueParser: (params: any) => params.newValue },
      { field: "ngayktthihanhkl", headerName: "Ngày KT thi hành KL", width: 140, filter: "agDateColumnFilter", filterParams: dateFilterParams, valueFormatter: (params: any) => formatDate(params.value), valueParser: (params: any) => params.newValue },
      { field: "lydo", headerName: "Lý do", width: 160, filter: true },
      { field: "lydotw", headerName: "Lý do TW", width: 160, filter: true },
      { field: "hinhthuccachchuc", headerName: "Hình thức cách chức", width: 160, filter: true },
      { field: "hinhthuccachchuctw", headerName: "Hình thức cách chức TW", width: 160, filter: true },
      { field: "viphamnqld", headerName: "Vi phạm NQLD", width: 130, filter: true },
      { field: "viphamnqldtw", headerName: "Vi phạm NQLD TW", width: 130, filter: true },
      { field: "iS_TAMHOAN", headerName: "Tạm hoãn", width: 90, filter: false, sortable: true, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned", cellEditor: "agCheckboxCellEditor", valueFormatter: (params: any) => params.value === "True" ? "Có" : "Không", cellRenderer: (params: any) => (
        <div className="flex items-center justify-center w-full h-full">
          <input 
            type="checkbox" 
            checked={params.value === "True"} 
            disabled 
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-not-allowed disabled:opacity-100"
            style={{
              accentColor: params.value === "True" ? '#2563eb' : '#9ca3af'
            }}
          />
        </div>
      ), headerComponent: () => {
        const [isChecked, setIsChecked] = useState(filterTamHoan)
        const checkboxRef = useRef<HTMLInputElement>(null)
        useEffect(() => {
          setIsChecked(filterTamHoan)
          if (checkboxRef.current) {
            checkboxRef.current.indeterminate = filterTamHoan === null
          }
        }, [filterTamHoan])
        return (
          <div className="flex items-center justify-center w-full h-full gap-1.5 px-1">
            <span className="text-xs font-bold">Tạm hoãn</span>
            <div className="relative inline-flex items-center">
              <input
                ref={checkboxRef}
                type="checkbox"
                checked={isChecked === true}
                onChange={() => {
                  const nextState = isChecked === null ? true : isChecked === true ? false : null
                  setFilterTamHoan(nextState)
                }}
                className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 transition-colors hover:border-blue-500"
                style={{
                  accentColor: '#2563eb'
                }}
                onClick={(e) => e.stopPropagation()}
                title={isChecked === null ? 'Tất cả' : isChecked === true ? 'Chỉ tạm hoãn' : 'Không tạm hoãn'}
              />
            </div>
          </div>
        )
      } },
      { field: "ngaybdtamhoan", headerName: "Ngày BD tạm hoãn", width: 140, filter: "agDateColumnFilter", filterParams: dateFilterParams, valueFormatter: (params: any) => formatDate(params.value), valueParser: (params: any) => params.newValue },
      { field: "ngaykttamhoan", headerName: "Ngày KT tạm hoãn", width: 140, filter: "agDateColumnFilter", filterParams: dateFilterParams, valueFormatter: (params: any) => formatDate(params.value), valueParser: (params: any) => params.newValue },
    ]
    return baseCols.map(col => ({
      ...col,
      hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
    }))
  }, [canEdit, canDelete, columnVisibility.visibleColumns, filterTamHoan])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: "0rem", paddingBottom: "0rem" }}>
        <div className="relative mb-2 px-0.5">
          <div className="flex gap-4 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab("search")}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${
                activeTab === "search"
                  ? "text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Bảng Thống Kê
              </span>
              {activeTab === "search" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("statistics")}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${
                activeTab === "statistics"
                  ? "text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Xem Thống Kê
              </span>
              {activeTab === "statistics" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
          </div>
        </div>

        {activeTab === "search" ? (
          <>
            <div className="flex justify-between items-center mb-1 pb-1 gap-2">
              <div className="flex gap-3 items-center relative">
                <ColumnSelector
                  columns={columns}
                  visibleColumns={columnVisibility.visibleColumns}
                  onToggleColumn={columnVisibility.toggleColumn}
                  showSidebar={columnVisibility.showColumnSidebar}
                  sidebarRef={columnVisibility.sidebarRef}
                  buttonRef={columnVisibility.buttonRef}
                  onToggleSidebar={columnVisibility.setShowColumnSidebar}
                  disabled={personDisciplines.length === 0}
                />
                <input
                  type="text"
                  placeholder="Tìm theo số thẻ, họ tên, đơn vị, số QĐ..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64"
                />
                <DateRangeFilter
                  getAll={getAll === 'true'}
                  onGetAllChange={(val) => setGetAll(val ? 'true' : 'false')}
                  fromDate={fromDate}
                  onFromDateChange={setFromDate}
                  toDate={toDate}
                  onToDateChange={setToDate}
                />
                <Button
                  onClick={handleSearch}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                  disabled={searchMutation.isPending}
                >
                  {searchMutation.isPending ? "Đang tìm..." : "Tìm kiếm"}
                </Button>
              </div>
              <div className="flex gap-1.5">
                <Button
                  onClick={() => setShowAddModal(true)}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                  disabled={!canAdd}
                >
                  Thêm
                </Button>
                <Button
                  onClick={handleExportExcel}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                  disabled={personDisciplines.length === 0 || exportMutation.isPending || !canExport}
                >
                  {exportMutation.isPending ? "Đang xuất..." : "Xuất"}
                </Button>
              </div>
            </div>

            {personDisciplines.length > 0 ? (
              <StandardDataTable
                rowData={filteredData}
                columnDefs={columns}
                paginationPageSize={ITEMS_PER_PAGE}
              />
            ) : (
              <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>Vui lòng nhấn "Tìm kiếm" để xem dữ liệu</p>
                </div>
              </div>
            )}

            <AddPersonDisciplineDialog
              open={showAddModal}
              onOpenChange={setShowAddModal}
              onSuccess={handleRefreshData}
            />
            <EditPersonDisciplineDialog
              open={showEditModal}
              onOpenChange={setShowEditModal}
              onSuccess={handleRefreshData}
              data={selectedItem}
            />
            <DeletePersonDisciplineDialog
              open={showDeleteModal}
              onOpenChange={setShowDeleteModal}
              onSuccess={handleRefreshData}
              data={selectedItem}
            />
          </>
        ) : (
          <DetailedStatisticsTab />
        )}
      </div>
    </>
  )
}
