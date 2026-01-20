import React, { useState, useEffect, useMemo } from 'react'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type MonthHoliday, type Holiday } from './api'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useMonthHolidays, useHolidays, useExportMonthHolidaysExcel, useExportHolidaysExcel } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddMonthHolidayDialog from './AddMonthHolidayDialog'
import EditMonthHolidayDialog from './EditMonthHolidayDialog'
import DeleteMonthHolidayDialog from './DeleteMonthHolidayDialog'
import AddHolidayDialog from './AddHolidayDialog'
import EditHolidayDialog from './EditHolidayDialog'
import DeleteHolidayDialog from './DeleteHolidayDialog'

const ITEMS_PER_PAGE = 50

export default function MonthHolidayPage() {
  const { toast } = useToast()
  const { language, t } = useLanguage()
  const { data: monthHolidays = [], isLoading: monthLoading, refetch: refetchMonths } = useMonthHolidays()
  const { data: holidays = [], isLoading: holidayLoading, refetch: refetchHolidays } = useHolidays()
  const exportMonthMutation = useExportMonthHolidaysExcel()
  const exportHolidayMutation = useExportHolidaysExcel()
  const { data: permissions } = useCurrentUserPermissions('DM-NCNL')
  
  const [searchMonthText, setSearchMonthText] = useSessionStorage('monthHoliday_searchMonthText', '')
  const [searchHolidayText, setSearchHolidayText] = useSessionStorage('monthHoliday_searchHolidayText', '')
  const [filteredMonths, setFilteredMonths] = useState<MonthHoliday[]>([])
  const [filteredHolidays, setFilteredHolidays] = useState<Holiday[]>([])
  const [showAddMonthModal, setShowAddMonthModal] = useState(false)
  const [showEditMonthModal, setShowEditMonthModal] = useState(false)
  const [showDeleteMonthModal, setShowDeleteMonthModal] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState<MonthHoliday | null>(null)
  const [showAddHolidayModal, setShowAddHolidayModal] = useState(false)
  const [showEditHolidayModal, setShowEditHolidayModal] = useState(false)
  const [showDeleteHolidayModal, setShowDeleteHolidayModal] = useState(false)
  const [selectedHoliday, setSelectedHoliday] = useState<Holiday | null>(null)

  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  const formatDate = (date: string) => {
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = d.getFullYear()
    return `${day}/${month}/${year}`
  }

  useEffect(() => {
    const filtered = monthHolidays.filter(m => {
      const search = searchMonthText.toLowerCase()
      return (
        m.month_Year.toLowerCase().includes(search) ||
        formatDate(m.from_Date).includes(search) ||
        formatDate(m.to_Date).includes(search) ||
        m.number_Day.toString().includes(search)
      )
    })
    setFilteredMonths(filtered)
  }, [searchMonthText, monthHolidays])

  useEffect(() => {
    const filtered = holidays.filter(h => {
      const search = searchHolidayText.toLowerCase()
      return (
        h.holiday_Name.toLowerCase().includes(search) ||
        h.holiday_Day.toLowerCase().includes(search) ||
        (h.remark || '').toLowerCase().includes(search)
      )
    })
    setFilteredHolidays(filtered)
  }, [searchHolidayText, holidays])

  const handleRefreshMonths = async () => {
    await refetchMonths()
  }

  const handleRefreshHolidays = async () => {
    await refetchHolidays()
  }

  const handleExportMonths = async () => {
    if (filteredMonths.length === 0) {
      toast({ title: t.monthHoliday.error, description: t.monthHoliday.noData, variant: 'destructive' })
      return
    }
    try {
      await exportMonthMutation.mutateAsync(filteredMonths)
      toast({ title: t.monthHoliday.success, description: t.monthHoliday.exportSuccess, variant: 'success' })
    } catch {
      toast({ title: t.monthHoliday.error, description: t.monthHoliday.exportFailed, variant: 'destructive' })
    }
  }

  const handleExportHolidays = async () => {
    if (filteredHolidays.length === 0) {
      toast({ title: t.monthHoliday.error, description: t.monthHoliday.noData, variant: 'destructive' })
      return
    }
    try {
      await exportHolidayMutation.mutateAsync(filteredHolidays)
      toast({ title: t.monthHoliday.success, description: t.monthHoliday.exportSuccess, variant: 'success' })
    } catch {
      toast({ title: t.monthHoliday.error, description: t.monthHoliday.exportFailed, variant: 'destructive' })
    }
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">{t.monthHoliday.actions}</span>
    </div>
  )

  const monthColumns: ColDef<MonthHoliday>[] = useMemo(() => [
    {
      headerComponent: ColumnHeaderComponent,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button onClick={() => { setSelectedMonth(params.data); setShowEditMonthModal(true); }} disabled={!canEdit} className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Sửa">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={() => { setSelectedMonth(params.data); setShowDeleteMonthModal(true); }} disabled={!canDelete} className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Xóa">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      ),
    },
    { field: 'month_Year', headerName: t.monthHoliday.monthYear, width: 120, pinned: 'left', filter: true },
    { field: 'from_Date', headerName: t.monthHoliday.fromDate, width: 120, filter: true, valueFormatter: (params) => formatDate(params.value) },
    { field: 'to_Date', headerName: t.monthHoliday.toDate, width: 120, filter: true, valueFormatter: (params) => formatDate(params.value) },
    { field: 'number_Day', headerName: t.monthHoliday.numberDay, width: 100, filter: true },
  ], [canEdit, canDelete, t, language])

  const holidayColumns: ColDef<Holiday>[] = useMemo(() => [
    {
      headerComponent: ColumnHeaderComponent,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button onClick={() => { setSelectedHoliday(params.data); setShowEditHolidayModal(true); }} disabled={!canEdit} className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Sửa">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={() => { setSelectedHoliday(params.data); setShowDeleteHolidayModal(true); }} disabled={!canDelete} className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Xóa">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      ),
    },
    { field: 'holiday_Day', headerName: t.monthHoliday.day, width: 120, pinned: 'left', filter: true, valueFormatter: (params) => formatDate(params.value) },
    { field: 'holiday_Name', headerName: t.monthHoliday.name, width: 200, pinned: 'left', filter: true },
    { field: 'remark', headerName: t.monthHoliday.remark, width: 200, filter: true },
  ], [canEdit, canDelete, t, language])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        {monthLoading || holidayLoading ? (
          <div className="text-center py-4 text-gray-500">{t.monthHoliday.loading}</div>
        ) : (
          <div className="flex-1 overflow-auto flex gap-4">
            {/* Ngày Công */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="rounded-lg shadow flex flex-col border h-full bg-white border-gray-200">
                <div className="px-4 py-2 font-bold flex items-center justify-between bg-blue-50 text-blue-700">
                  <span>{t.monthHoliday.workingDay} <span className="text-xs font-normal ml-2">{filteredMonths.length} {t.monthHoliday.records}</span></span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={t.monthHoliday.search}
                      value={searchMonthText}
                      onChange={(e) => setSearchMonthText(e.target.value)}
                      className="w-48 px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 bg-white border-gray-300 focus:ring-blue-400"
                    />
                    <Button onClick={handleExportMonths} size="sm" className="!bg-green-600 hover:!bg-green-700 !text-white !h-7 !text-xs" disabled={filteredMonths.length === 0 || exportMonthMutation.isPending}>
                      {exportMonthMutation.isPending ? t.monthHoliday.exporting : t.monthHoliday.export}
                    </Button>
                    <Button onClick={() => setShowAddMonthModal(true)} size="sm" className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-7 !text-xs" disabled={!canAdd}>
                      {t.monthHoliday.add}
                    </Button>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden">
                  <StandardDataTable
                    rowData={filteredMonths}
                    columnDefs={monthColumns}
                    paginationPageSize={ITEMS_PER_PAGE}
                    showWrapper={false}
                    emptyMessage={t.monthHoliday.noData}
                  />
                </div>
              </div>
            </div>

            {/* Ngày Lễ */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="rounded-lg shadow flex flex-col border h-full bg-white border-gray-200">
                <div className="px-4 py-2 font-bold flex items-center justify-between bg-green-50 text-green-700">
                  <span>{t.monthHoliday.holiday} <span className="text-xs font-normal ml-2">{filteredHolidays.length} {t.monthHoliday.records}</span></span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={t.monthHoliday.search}
                      value={searchHolidayText}
                      onChange={(e) => setSearchHolidayText(e.target.value)}
                      className="w-48 px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 bg-white border-gray-300 focus:ring-green-400"
                    />
                    <Button onClick={handleExportHolidays} size="sm" className="!bg-green-600 hover:!bg-green-700 !text-white !h-7 !text-xs" disabled={filteredHolidays.length === 0 || exportHolidayMutation.isPending}>
                      {exportHolidayMutation.isPending ? t.monthHoliday.exporting : t.monthHoliday.export}
                    </Button>
                    <Button onClick={() => setShowAddHolidayModal(true)} size="sm" className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-7 !text-xs" disabled={!canAdd}>
                      {t.monthHoliday.add}
                    </Button>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden">
                  <StandardDataTable
                    rowData={filteredHolidays}
                    columnDefs={holidayColumns}
                    paginationPageSize={ITEMS_PER_PAGE}
                    showWrapper={false}
                    emptyMessage={t.monthHoliday.noData}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <AddMonthHolidayDialog open={showAddMonthModal} onOpenChange={setShowAddMonthModal} onSuccess={handleRefreshMonths} />
        <EditMonthHolidayDialog open={showEditMonthModal} onOpenChange={setShowEditMonthModal} onSuccess={handleRefreshMonths} data={selectedMonth} />
        <DeleteMonthHolidayDialog open={showDeleteMonthModal} onOpenChange={setShowDeleteMonthModal} onSuccess={handleRefreshMonths} data={selectedMonth} />
        <AddHolidayDialog open={showAddHolidayModal} onOpenChange={setShowAddHolidayModal} onSuccess={handleRefreshHolidays} />
        <EditHolidayDialog open={showEditHolidayModal} onOpenChange={setShowEditHolidayModal} onSuccess={handleRefreshHolidays} data={selectedHoliday} />
        <DeleteHolidayDialog open={showDeleteHolidayModal} onOpenChange={setShowDeleteHolidayModal} onSuccess={handleRefreshHolidays} data={selectedHoliday} />
      </div>
    </>
  )
}
