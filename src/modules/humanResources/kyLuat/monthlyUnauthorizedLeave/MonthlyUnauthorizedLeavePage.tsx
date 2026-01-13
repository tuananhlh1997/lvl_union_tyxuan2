import { useState, useMemo } from 'react'
import { useMonthlyUnauthorizedLeave, useFactories, useExportMonthlyUnauthorizedLeaveExcel } from './monthlyUnauthorizedLeaveHooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Combobox } from '@/components/ui/combobox'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Checkbox } from '@/components/ui/checkbox'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'

export default function MonthlyUnauthorizedLeavePage() {
  const { toast } = useToast()
  const currentDate = new Date()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)

  const formatDate = (date: Date) => date.toISOString().split('T')[0]
  
  const [startDate, setStartDate] = useSessionStorage('monthlyUnauthorizedLeave_startDate', formatDate(firstDayOfMonth))
  const [endDate, setEndDate] = useSessionStorage('monthlyUnauthorizedLeave_endDate', formatDate(lastDayOfMonth))
  const [selectedFactory, setSelectedFactory] = useSessionStorage('monthlyUnauthorizedLeave_factory', '')
  const [includeTerminated, setIncludeTerminated] = useSessionStorage('monthlyUnauthorizedLeave_includeTerminated', 'true')
  const [includeTR5, setIncludeTR5] = useSessionStorage('monthlyUnauthorizedLeave_includeTR5', 'false')
  const [hasSearched, setHasSearched] = useState(false)
  const [appliedParams, setAppliedParams] = useState({
    startDate: formatDate(firstDayOfMonth),
    endDate: formatDate(lastDayOfMonth),
    factory: '',
    includeTerminated: true,
    includeTR5: false,
  })

  const { data: factories = [] } = useFactories()
  const { data: leaveData = [], isLoading } = useMonthlyUnauthorizedLeave(appliedParams, hasSearched)
  const { data: permissions } = useCurrentUserPermissions('NS-KLLD-TKOPTT')
  const exportMutation = useExportMonthlyUnauthorizedLeaveExcel()

  const canExport = permissions?.can_Export ?? false

  const factoryOptions = factories.map((factory: string) => ({
    value: factory,
    label: factory,
  }))

  const showTR5Option = selectedFactory === 'Khu B' && includeTerminated === 'true'

  const handleStartDateChange = (newStartDate: string) => {
    setStartDate(newStartDate)
    const [year, month] = newStartDate.split('-').map(Number)
    const lastDay = new Date(year, month, 0)
    const endDateStr = `${year}-${String(month).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`
    setEndDate(endDateStr)
  }

  const handleSearch = () => {
    if (!selectedFactory) {
      toast({
        title: 'Lỗi',
        description: 'Vui lòng chọn xưởng',
        variant: 'destructive',
      })
      return
    }
    setAppliedParams({
      startDate,
      endDate,
      factory: selectedFactory,
      includeTerminated: includeTerminated === 'true',
      includeTR5: showTR5Option ? includeTR5 === 'true' : false,
    })
    setHasSearched(true)
  }

  const handleExportExcel = async () => {
    try {
      await exportMutation.mutateAsync(leaveData)
      toast({
        title: 'Thành công',
        description: 'Xuất Excel thành công',
        variant: 'success',
      })
    } catch (err) {
      toast({
        title: 'Lỗi',
        description: 'Xuất Excel thất bại',
        variant: 'destructive',
      })
    }
  }

  const columns: ColDef[] = useMemo(() => {
    const baseCols: ColDef[] = [
      { field: 'sothe', headerName: 'Số Thẻ', width: 120, pinned: 'left', filter: true },
      { field: 'ten', headerName: 'Họ Tên', width: 180, pinned: 'left', filter: true },
      { field: 'donvi', headerName: 'Đơn Vị', width: 120, pinned: 'left', filter: true },
      { field: 'xuong', headerName: 'Xưởng', width: 100, pinned: 'left', filter: true },
    ]

    const dayCols = Array.from({ length: 31 }, (_, i) => ({
      field: `ngaY${i + 1}`,
      headerName: `Ngày ${i + 1}`,
      width: 110,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellStyle: (params: any) => params.value === 'O' ? { backgroundColor: '#ffcccc', fontWeight: 'bold' } : {}
    } as ColDef))

    const summaryCols: ColDef[] = [
      { field: 'tongcong', headerName: 'Tổng Công', width: 110, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned' },
      { field: 'tongconggio', headerName: 'Tổng Giờ', width: 100, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned' },
      { field: 'ghichu', headerName: 'Ghi Chú', width: 250, filter: true },
    ]

    return [...baseCols, ...dayCols, ...summaryCols]
  }, [])

  return (
    <>
      <style>{`
        ${TABLE_HEADER_STYLE}
        input[type="radio"]:focus {
          outline: none;
          box-shadow: none;
        }
      `}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: "0rem", paddingBottom: "0rem" }}>
        <div className="flex flex-col gap-2 mb-1 pb-1">
          <div className="flex justify-between items-end">
            <div className="flex gap-3 items-end">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium">Từ ngày</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 w-[150px]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium">Đến ngày</label>
              <input
                type="date"
                value={endDate}
                disabled
                className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 w-[150px] bg-gray-100 cursor-not-allowed"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium">Xưởng</label>
              <div className="w-[150px]">
                <Combobox
                  options={factoryOptions}
                  value={selectedFactory}
                  onValueChange={setSelectedFactory}
                  placeholder="Chọn xưởng"
                  compact
                />
              </div>
            </div>

            <Button
              onClick={handleSearch}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
              disabled={isLoading}
            >
              {isLoading ? "Đang tìm..." : "Tìm kiếm"}
            </Button>
            </div>

            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={!canExport || leaveData.length === 0 || exportMutation.isPending}
            >
              {exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="includeTerminated"
                name="terminatedStatus"
                checked={includeTerminated === 'true'}
                onChange={() => setIncludeTerminated('true')}
                className="w-4 h-4 cursor-pointer focus:outline-none focus:ring-0"
              />
              <label htmlFor="includeTerminated" className="text-xs font-medium cursor-pointer">
                Bao gồm NV thôi việc
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="excludeResigned"
                name="terminatedStatus"
                checked={includeTerminated === 'false'}
                onChange={() => setIncludeTerminated('false')}
                className="w-4 h-4 cursor-pointer focus:outline-none focus:ring-0"
              />
              <label htmlFor="excludeResigned" className="text-xs font-medium cursor-pointer">
                Không bao gồm nghỉ việc
              </label>
            </div>

            {showTR5Option && (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="includeTR5"
                  checked={includeTR5 === 'true'}
                  onCheckedChange={(checked) => setIncludeTR5(String(checked))}
                />
                <label htmlFor="includeTR5" className="text-xs font-medium cursor-pointer">
                  Bao gồm TR5
                </label>
              </div>
            )}
          </div>
        </div>

        {leaveData.length > 0 ? (
          <StandardDataTable
            rowData={leaveData}
            columnDefs={columns}
          />
        ) : (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Vui lòng nhấn "Tìm kiếm" để xem dữ liệu</p>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
