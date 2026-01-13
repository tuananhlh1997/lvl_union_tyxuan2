import React, { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, ColumnSelector, TABLE_HEADER_STYLE } from '@/shared/components'
import { useColumnVisibility } from '@/shared/hooks'
import { useFactories, useUnionDepartments, useMonthlyRatingData, useSubmitRating, useExportRatingExcel } from './hooks'
import { useRatings } from '@/modules/category/rating/hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Combobox } from '@/components/ui/combobox'
import { DatePicker } from '@/components/ui/date_picker'
import type { RatingPerson } from './api'

const ITEMS_PER_PAGE = 50

const formatDateDisplay = (dateStr: string) => {
  if (!dateStr) return '-'
  const parts = dateStr.split('-')
  if (parts.length >= 2) return `${parts[1]}-${parts[0]}`
  return dateStr
}

const formatDateDDMMYYYY = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

const getCurrentMonth = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}-01`
}

export default function RatingMonthPage() {
  const { toast } = useToast()
  const { data: factories = [] } = useFactories()
  const { data: departments = [] } = useUnionDepartments()
  const { data: permissions } = useCurrentUserPermissions('DM-BBT')
  const [selectedType, setSelectedType] = useSessionStorage('ratingMonth_type', 'donvi')
  const [selectedValue, setSelectedValue] = useSessionStorage('ratingMonth_value', '')
  const [selectedDate, setSelectedDate] = useSessionStorage('ratingMonth_date', getCurrentMonth())
  const [loadData, setLoadData] = useState(false)

  useEffect(() => {
    setLoadData(false)
  }, [selectedType, selectedValue, selectedDate])
  const [pendingChanges, setPendingChanges] = useState<Record<string, string>>({})
  const [selectedCount, setSelectedCount] = useState(0)
  const gridApiRef = React.useRef<any>(null)

  const { data: ratingData = [], isLoading: dataLoading } = useMonthlyRatingData(
    selectedType === 'donvi',
    selectedValue,
    selectedDate ? `${selectedDate.substring(0, 7)}-01` : '',
    loadData
  )

  const { data: ratingTypes = [] } = useRatings()
  const submitRatingMutation = useSubmitRating()
  const exportExcelMutation = useExportRatingExcel()

  const canView = permissions?.can_View ?? false

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ['person_id', 'person_name', 'donvi', 'date_come_in', 'position_ID', 'year_rating', 'month_rating', 'rating_id', 'oo_vacation', 'ro_vacation', 'co_vacation', 'o_vacation', 'kt_vacation', 'r1_Vacation', 'ts_vacation', 'tnld_vacation', 'check_In_Late', 'dq_vacation', 'ds_vacation', 'st_vacation', 'khhgd_vacation', 'qs_vacation', 'p_Vacation', 'pd_vacation']
  })

  const handleLoadData = () => {
    if (!selectedValue || !selectedDate) {
      toast({ title: 'Lỗi', description: 'Vui lòng chọn đơn vị/xưởng và ngày', variant: 'destructive' })
      return
    }
    setLoadData(true)
  }

  const handleRatingAll = async () => {
    const dateStr = selectedDate.replace(/-/g, '/')
    let successCount = 0
    for (const person of ratingData) {
      try {
        await submitRatingMutation.mutateAsync({ ngay: dateStr, sothe: person.person_id, binhbau: '', user: person.person_id })
        successCount++
      } catch (error) {
        console.error(`Lỗi chấm cho ${person.person_name}:`, error)
      }
    }
    toast({ title: 'Thành công', description: `Chấm bình bầu cho ${successCount}/${ratingData.length} người`, variant: 'success' })
    setLoadData(true)
  }

  const handleSaveChanges = async () => {
    const dateStr = selectedDate.replace(/-/g, '/')
    let successCount = 0
    for (const [personId, ratingValue] of Object.entries(pendingChanges)) {
      try {
        await submitRatingMutation.mutateAsync({ ngay: dateStr, sothe: personId, binhbau: ratingValue, user: personId })
        successCount++
      } catch (error) {
        console.error(`Lỗi lưu cho ${personId}:`, error)
      }
    }
    setPendingChanges({})
    toast({ title: 'Thành công', description: `Lưu bình bầu cho ${successCount}/${Object.keys(pendingChanges).length} người`, variant: 'success' })
    setLoadData(true)
  }

  const handleCancelChanges = () => {
    setPendingChanges({})
  }

  const handleRatingSelected = async () => {
    const selectedNodes = gridApiRef.current?.getSelectedNodes() || []
    const selectedData = selectedNodes.map((node: any) => node.data)
    const dateStr = selectedDate.replace(/-/g, '/')
    let successCount = 0
    for (const person of selectedData) {
      try {
        await submitRatingMutation.mutateAsync({ ngay: dateStr, sothe: person.person_id, binhbau: '', user: person.person_id })
        successCount++
      } catch (error) {
        console.error(`Lỗi chấm cho ${person.person_name}:`, error)
      }
    }
    gridApiRef.current?.deselectAll()
    toast({ title: 'Thành công', description: `Chấm bình bầu cho ${successCount}/${selectedData.length} người`, variant: 'success' })
    setLoadData(true)
  }

  const handleExportExcel = async () => {
    try {
      const response = await exportExcelMutation.mutateAsync(ratingData)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `rating_${selectedDate}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      toast({ title: 'Thành công', description: 'Xuất Excel thành công', variant: 'success' })
    } catch {
      toast({ title: 'Lỗi', description: 'Xuất Excel thất bại', variant: 'destructive' })
    }
  }

  const typeOptions = [
    { value: 'factory', label: 'Xưởng' },
    { value: 'donvi', label: 'Đơn vị' },
  ]

  const factoryOptions = factories.map(f => ({ value: f.factory, label: f.factory }))
  const departmentOptions = departments.map(d => ({ value: d.department_ID, label: d.department_Name }))
  const options = selectedType === 'factory' ? factoryOptions : departmentOptions

  const getRatingStats = () => {
    const stats: Record<string, { count: number; percentage: number }> = {}
    const totalPeople = ratingData.length
    ratingData.forEach(person => {
      const ratingId = pendingChanges[person.person_id] ?? person.rating_id
      if (ratingId) {
        if (!stats[ratingId]) stats[ratingId] = { count: 0, percentage: 0 }
        stats[ratingId].count++
      }
    })
    Object.keys(stats).forEach(key => {
      stats[key].percentage = totalPeople > 0 ? (stats[key].count / totalPeople) * 100 : 0
    })
    return stats
  }

  const ratingStats = getRatingStats()

  const getVacationStats = () => {
    let totalOO = 0, totalCO = 0, totalRO = 0, totalO = 0
    ratingData.forEach(person => {
      totalOO += parseInt(person.oo_vacation) || 0
      totalCO += parseInt(person.co_vacation) || 0
      totalRO += parseInt(person.ro_vacation) || 0
      totalO += parseInt(person.o_vacation) || 0
    })
    return { countOOCORO: totalOO + totalCO + totalRO, countO: totalO, oocroRatio: 0.0, oRatio: 0.0 }
  }

  const vacationStats = getVacationStats()

  const columns: ColDef<RatingPerson>[] = useMemo(() => {
    const baseCols: ColDef<RatingPerson>[] = [
    { headerName: '', width: 50, pinned: 'left', checkboxSelection: true, headerCheckboxSelection: true, resizable: false, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned' },
    { field: 'person_id', headerName: 'Mã NV', width: 100, pinned: 'left', filter: true },
    { field: 'person_name', headerName: 'Tên NV', width: 180, pinned: 'left', filter: true },
    { field: 'donvi', headerName: 'Đơn vị', width: 110, filter: true },
    { field: 'date_come_in', headerName: 'Ngày vào', width: 110, filter: true, valueFormatter: (params) => formatDateDDMMYYYY(params.value) },
    { field: 'position_ID', headerName: 'Chức vụ', width: 100, filter: true },
    { field: 'year_rating', headerName: 'Năm', width: 80, filter: true },
    { field: 'month_rating', headerName: 'Tháng', width: 90, filter: true, valueFormatter: (params) => formatDateDisplay(params.value) },
    {
      field: 'rating_id',
      headerName: 'Loại BB',
      width: 120,
      cellClass: (params) => params.data && pendingChanges[params.data.person_id] ? 'bg-orange-200 flex items-center' : 'flex items-center',
      cellRenderer: (params: any) => {
        if (!params.data) return null
        return (
          <div className="w-full flex items-center h-full" onClick={(e) => e.stopPropagation()}>
            <div className="combobox-in-cell w-full">
              <Combobox
                compact
                options={ratingTypes.map(r => ({ value: r.rating_ID, label: r.rating_ID }))}
                value={pendingChanges[params.data.person_id] ?? params.value ?? ''}
                onValueChange={(value) => {
                  setPendingChanges(prev => ({ ...prev, [params.data.person_id]: value }))
                }}
                placeholder="Chọn..."
              />
            </div>
          </div>
        )
      },
    },
    { field: 'oo_vacation', headerName: 'OO', width: 70, filter: true },
    { field: 'ro_vacation', headerName: 'RO', width: 70, filter: true },
    { field: 'co_vacation', headerName: 'CO', width: 70, filter: true },
    { field: 'o_vacation', headerName: 'O', width: 70, filter: true },
    { field: 'kt_vacation', headerName: 'KT', width: 70, filter: true },
    { field: 'r1_Vacation', headerName: 'R1', width: 70, filter: true },
    { field: 'ts_vacation', headerName: 'TS', width: 70, filter: true },
    { field: 'tnld_vacation', headerName: 'TNLD', width: 80, filter: true },
    { field: 'check_In_Late', headerName: 'Đi trễ', width: 80, filter: true },
    { field: 'dq_vacation', headerName: 'DQ', width: 70, filter: true },
    { field: 'ds_vacation', headerName: 'DS', width: 70, filter: true },
    { field: 'st_vacation', headerName: 'ST', width: 70, filter: true },
    { field: 'khhgd_vacation', headerName: 'KHHGD', width: 90, filter: true },
    { field: 'qs_vacation', headerName: 'QS', width: 70, filter: true },
    { field: 'p_Vacation', headerName: 'P', width: 70, filter: true },
    { field: 'pd_vacation', headerName: 'PD', width: 70, filter: true },
  ]
  return baseCols.map(col => ({
    ...col,
    hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
  }))
  }, [ratingTypes, pendingChanges, columnVisibility.visibleColumns])

  return (
    <>
      <style>
        {TABLE_HEADER_STYLE}
        {`
          .ag-cell .combobox-in-cell {
            height: 20px !important;
            min-height: 20px !important;
          }
          .ag-cell .combobox-in-cell button {
            height: 20px !important;
            min-height: 20px !important;
            padding: 0 4px !important;
            font-size: 11px !important;
          }
          .ag-cell[col-id="rating_id"] {
            pointer-events: none !important;
          }
          .ag-cell[col-id="rating_id"] .combobox-in-cell {
            pointer-events: auto !important;
          }
        `}
      </style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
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
              disabled={ratingData.length === 0}
            />
            <div className="w-32">
              <Combobox options={typeOptions} value={selectedType} onValueChange={(value) => { setSelectedType(value); setSelectedValue(''); setLoadData(false) }} placeholder="Loại" compact />
            </div>
            <div className="w-64">
              <Combobox options={options} value={selectedValue} onValueChange={(value) => { setSelectedValue(value); setLoadData(false) }} placeholder="Chọn..." compact />
            </div>
            <div className="w-40">
              <DatePicker value={selectedDate} onValueChange={(value) => { setSelectedDate(value); setLoadData(false) }} placeholder="DD-MM-YYYY" />
            </div>
            <Button onClick={handleLoadData} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white" disabled={!canView || dataLoading}>
              {dataLoading ? 'Đang tải...' : 'Tìm kiếm'}
            </Button>
          </div>
          <div className="flex gap-1.5">
            {selectedCount > 0 && (
              <Button onClick={handleRatingSelected} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white" disabled={!canView || submitRatingMutation.isPending}>
                {submitRatingMutation.isPending ? 'Đang chấm...' : `Chấm đã chọn (${selectedCount})`}
              </Button>
            )}

            {Object.keys(pendingChanges).length > 0 && (
              <>
                <Button onClick={handleCancelChanges} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-gray-600 hover:!bg-gray-700 !text-white" disabled={submitRatingMutation.isPending}>
                  Hủy
                </Button>
                <Button onClick={handleSaveChanges} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white" disabled={!canView || submitRatingMutation.isPending}>
                  {submitRatingMutation.isPending ? 'Đang lưu...' : `Lưu (${Object.keys(pendingChanges).length})`}
                </Button>
              </>
            )}
            <Button onClick={handleRatingAll} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-orange-600 hover:!bg-orange-700 !text-white" disabled={!canView || ratingData.length === 0 || submitRatingMutation.isPending}>
              {submitRatingMutation.isPending ? 'Đang chấm...' : 'Chấm tự động'}
            </Button>
            <Button onClick={handleExportExcel} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white" disabled={!canView || ratingData.length === 0 || exportExcelMutation.isPending}>
              {exportExcelMutation.isPending ? 'Đang xuất...' : 'Xuất'}
            </Button>
          </div>
        </div>

        {ratingData.length > 0 ? (
          <StandardDataTable
            rowData={ratingData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
            onGridReady={(params) => {
              gridApiRef.current = params.api
              params.api.addEventListener('selectionChanged', () => {
                setSelectedCount(params.api.getSelectedNodes().length)
              })
            }}
            getRowId={(params) => params.data.person_id}
            rowSelection="multiple"
            suppressRowClickSelection={true}
          />
        ) : (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Vui lòng nhấn "Tìm kiếm" để xem dữ liệu</p>
            </div>
          </div>
        )}

        {!dataLoading && ratingData.length > 0 && (
          <div className="py-1.5 px-3 bg-blue-50 border-l-4 border-blue-600 mt-1">
            <div className="flex flex-wrap text-xs gap-6 items-center">
              <div className="flex flex-wrap gap-3">
                {Object.entries(ratingStats).map(([ratingId, stats]) => (
                  <span key={ratingId} className="font-semibold text-blue-900">
                    {ratingId}: <span className="text-blue-600">{stats.count}</span> ({stats.percentage.toFixed(2)}%)
                  </span>
                ))}
              </div>
              <div className="h-4 border-r border-blue-400"></div>
              <span className="font-semibold text-green-900">
                OO+CO+RO: <span className="text-green-600">{vacationStats.countOOCORO}</span> | O: <span className="text-green-600">{vacationStats.countO}</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
