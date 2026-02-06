import { useState, useMemo, memo, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Download, Plus, Edit, Loader2 } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'
import { getUnionVisitApi, type UnionVisitData } from './api'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import AddUnionVisitDialog from './AddUnionVisitDialog'
import UnionSituationTab from './UnionSituationTab'
import UnionGoldHeartFundTab from './UnionGoldHeartFundTab'
import UnionRatingTab from './UnionRatingTab'
import { useLanguage } from '@/shared/i18n/useLanguage'
import ListFilter from '@/shared/components/ListFilter'
import { DatePicker } from '@/components/ui/date_picker'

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

const formatCurrency = (value: number | null | undefined): string => {
  if (!value) return '0'
  return value.toLocaleString('vi-VN')
}

function UnionVisitTab() {
  const { t } = useLanguage()
  // Default to today
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const [fromDate, setFromDate] = useState(today)
  const [toDate, setToDate] = useState(today)
  const [hasSearched, setHasSearched] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<UnionVisitData | null>(null)
  const [displayedData, setDisplayedData] = useState<UnionVisitData[]>([])
  const [isExporting, setIsExporting] = useState(false)

  const queryClient = useQueryClient()
  const { data: visitList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionVisit', fromDate, toDate],
    queryFn: async () => {
      const response = await getUnionVisitApi(fromDate, toDate)
      return response.data.data || []
    },
    enabled: false,
  })

  const handleDialogSuccess = (data?: UnionVisitData) => {
    if (data) {
      const queryKey = ['unionVisit', fromDate, toDate]
      queryClient.setQueryData(queryKey, (oldData: UnionVisitData[] | undefined) => {
        const list = oldData ? [...oldData] : []
        const index = list.findIndex(item => item.person_ID === data.person_ID)
        if (index !== -1) {
          list[index] = { ...list[index], ...data }
        } else {
          list.unshift(data)
        }
        return list
      })

      if (editingRow && editingRow.person_ID === data.person_ID) {
        setEditingRow(null)
      }
    } else {
      refetch()
    }
  }

  const columns: ColDef<UnionVisitData>[] = useMemo(() => [
    {
      headerName: t.union.common.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    {
      headerName: t.union.common.actions,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => setEditingRow(params.data)}
            className="p-1 rounded hover:bg-yellow-100"
            title={t.union.common.edit}
          >
            <Edit className="w-4 h-4 text-yellow-600" />
          </button>
        </div>
      )
    },
    { field: 'person_ID', headerName: t.union.care.columns.personId, width: 100, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'person_Name', headerName: t.union.care.columns.personName, width: 180, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'department_Current', headerName: t.union.care.columns.department, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'leaderFullName', headerName: t.union.care.columns.leaderName, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'leaderEmployeeId', headerName: t.union.care.columns.leaderId, width: 120, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'leaderDepartment', headerName: t.union.care.columns.leaderDept, width: 150, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'decided_Number', headerName: t.union.care.columns.decisionNo, width: 100, filter: true, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'nation_Name', headerName: t.union.care.columns.nation, width: 100, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'male', headerName: t.union.care.columns.male, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? 'X' : '', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'female', headerName: t.union.care.columns.female, width: 80, filter: ListFilter, valueFormatter: (params: any) => params.value ? 'X' : '', wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'birthday', headerName: t.union.care.columns.birthday, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'position_Name', headerName: t.union.care.columns.position, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'position_Union', headerName: t.union.care.columns.unionPosition, width: 120, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'date_Come_In', headerName: t.union.care.columns.dateComeIn, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'signed_Contract_Date', headerName: t.union.care.columns.signedDate, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    { field: 'date_Join_Union', headerName: t.union.care.columns.dateJoinUnion, width: 120, filter: true, valueFormatter: (params: any) => formatDate(params.value), wrapHeaderText: true, autoHeaderHeight: true },
    {
      field: 'date_Visit',
      headerName: t.union.care.columns.dateVisit,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatDate(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    { field: 'bank_Number', headerName: t.union.care.columns.bankNumber, width: 130, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
    {
      field: 'money_Married',
      headerName: t.union.care.columns.moneyMarried,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Pregnancy_1',
      headerName: t.union.care.columns.moneyPregnancy1,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Pregnancy_2',
      headerName: t.union.care.columns.moneyPregnancy2,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Social_Insurance',
      headerName: t.union.care.columns.moneySocialIns,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Miscarriage',
      headerName: t.union.care.columns.moneyMiscarriage,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Hospital_Stay',
      headerName: t.union.care.columns.moneyHospital,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Surgery',
      headerName: t.union.care.columns.moneySurgery,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_KHHGD',
      headerName: t.union.care.columns.moneyKHHGD,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Funeral',
      headerName: t.union.care.columns.moneyFuneral,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'money_Difficult',
      headerName: t.union.care.columns.moneyDifficult,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    {
      field: 'tongcong',
      headerName: t.union.care.columns.total,
      width: 120,
      filter: true,
      valueFormatter: (params: any) => formatCurrency(params.value),
      wrapHeaderText: true,
      autoHeaderHeight: true
    },
    { field: 'signed', headerName: t.union.care.columns.signed, width: 80, filter: ListFilter, wrapHeaderText: true, autoHeaderHeight: true },
  ], [t])

  const handleSearch = async () => {
    setHasSearched(true)
    refetch()
  }

  const handleExport = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : visitList
    if (dataToExport.length === 0) {
      toast({ title: t.union.common.error, description: t.union.common.noDataToExport, variant: 'destructive' })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({ ...item, stt: index + 1 }))
      const columnsData = [
        { field: 'stt', headerName: t.union.common.stt, width: 60 },
        { field: 'person_ID', headerName: t.union.care.columns.personId.replace('\n工号', ''), width: 100 },
        { field: 'person_Name', headerName: t.union.care.columns.personName.replace('\n姓名', ''), width: 180 },
        { field: 'department_Current', headerName: t.union.care.columns.department.replace('\n单位', ''), width: 150 },
        { field: 'leaderFullName', headerName: t.union.care.columns.leaderName.replace('\n组长', ''), width: 150 },
        { field: 'leaderEmployeeId', headerName: t.union.care.columns.leaderId.replace('\n组长号', ''), width: 120 },
        { field: 'leaderDepartment', headerName: t.union.care.columns.leaderDept.replace('\n组长单位', ''), width: 150 },
        { field: 'decided_Number', headerName: t.union.care.columns.decisionNo.replace('\n決定號', ''), width: 100 },
        { field: 'nation_Name', headerName: t.union.care.columns.nation.replace('\n民族', ''), width: 100 },
        { field: 'male', headerName: t.union.care.columns.male.replace('\n男', ''), width: 80 },
        { field: 'female', headerName: t.union.care.columns.female.replace('\n女', ''), width: 80 },
        { field: 'birthday', headerName: t.union.care.columns.birthday.replace('\n生日', ''), width: 120 },
        { field: 'position_Name', headerName: t.union.care.columns.position.replace('\n公司职务', ''), width: 120 },
        { field: 'position_Union', headerName: t.union.care.columns.unionPosition.replace('\n工团职务', ''), width: 120 },
        { field: 'date_Come_In', headerName: t.union.care.columns.dateComeIn.replace('\n入职日期', ''), width: 120 },
        { field: 'signed_Contract_Date', headerName: t.union.care.columns.signedDate.replace('\n签合同日', ''), width: 120 },
        { field: 'date_Join_Union', headerName: t.union.care.columns.dateJoinUnion.replace('\n加入團員日', ''), width: 120 },
        { field: 'date_Visit', headerName: t.union.care.columns.dateVisit.replace('\n访问日', ''), width: 120 },
        { field: 'bank_Number', headerName: t.union.care.columns.bankNumber.replace('\n賬戶号', ''), width: 130 },
        { field: 'money_Married', headerName: t.union.care.columns.moneyMarried.replace('\n结婚金', ''), width: 120 },
        { field: 'money_Pregnancy_1', headerName: t.union.care.columns.moneyPregnancy1.replace('\n怀孕1', ''), width: 120 },
        { field: 'money_Pregnancy_2', headerName: t.union.care.columns.moneyPregnancy2.replace('\n怀孕2', ''), width: 120 },
        { field: 'money_Social_Insurance', headerName: t.union.care.columns.moneySocialIns.replace('\n社保', ''), width: 120 },
        { field: 'money_Miscarriage', headerName: t.union.care.columns.moneyMiscarriage.replace('\n流产', ''), width: 120 },
        { field: 'money_Hospital_Stay', headerName: t.union.care.columns.moneyHospital.replace('\n住院', ''), width: 120 },
        { field: 'money_Surgery', headerName: t.union.care.columns.moneySurgery.replace('\n手术', ''), width: 120 },
        { field: 'money_KHHGD', headerName: t.union.care.columns.moneyKHHGD.replace('\n计划生育', ''), width: 120 },
        { field: 'money_Funeral', headerName: t.union.care.columns.moneyFuneral.replace('\n葬礼', ''), width: 120 },
        { field: 'money_Difficult', headerName: t.union.care.columns.moneyDifficult.replace('\n困难', ''), width: 120 },
        { field: 'tongcong', headerName: t.union.care.columns.total.replace('\n总计', ''), width: 120 },
        { field: 'signed', headerName: t.union.care.columns.signed.replace('\n签名', ''), width: 80 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, 'Thăm Hỏi', savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ThamHoi_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast({ title: t.union.common.success, description: t.union.common.exportSuccess, variant: 'success' })
    } catch (error) {
      toast({ title: t.union.common.error, description: t.union.common.exportFailed, variant: 'destructive' })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <style>
        {TABLE_HEADER_STYLE}
        {`
          .ag-header-cell-text {
            white-space: pre-line !important;
            line-height: 1.2 !important;
          }
        `}
      </style>
      {isExporting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{t.union.common.exporting}</span>
          </div>
        </div>
      )}
      <div className="flex justify-between items-center mb-1 pb-1 gap-2">
        <div className="flex gap-1.5 items-center">
          <div className="flex items-center gap-1">
            <label className="text-xs font-medium text-gray-700">{t.union.common.fromDate}</label>
            <DatePicker
              value={fromDate}
              onValueChange={setFromDate}
              placeholder="dd-mm-yyyy"
              className="w-36"
            />
          </div>
          <div className="flex items-center gap-1">
            <label className="text-xs font-medium text-gray-700">{t.union.common.toDate}</label>
            <DatePicker
              value={toDate}
              onValueChange={setToDate}
              placeholder="dd-mm-yyyy"
              className="w-36"
            />
          </div>
          <Button
            onClick={handleSearch}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
            disabled={isLoading}
          >
            {isLoading ? t.union.common.loading : t.union.common.search}
          </Button>
        </div>
        <div className="flex gap-1.5">
          <Button
            onClick={() => setShowAddDialog(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            {t.union.common.add}
          </Button>
          <Button
            onClick={handleExport}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={!hasSearched || visitList.length === 0 || isExporting}
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            {isExporting ? t.union.common.exporting.replace('...', '') : t.union.common.exportExcel}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.loading}</p>
          </div>
        </div>
      ) : !hasSearched ? (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.pleaseSelectDateRange}</p>
          </div>
        </div>
      ) : visitList.length > 0 ? (
        <StandardDataTable
          rowData={visitList}
          columnDefs={columns}
          paginationPageSize={ITEMS_PER_PAGE}
          onFilterChanged={(data) => setDisplayedData(data)}
        />
      ) : (
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.noData}</p>
          </div>
        </div>
      )}
      <AddUnionVisitDialog open={showAddDialog} onOpenChange={setShowAddDialog} onSuccess={handleDialogSuccess} />
      <AddUnionVisitDialog open={!!editingRow} onOpenChange={(open) => !open && setEditingRow(null)} onSuccess={handleDialogSuccess} editingData={editingRow} />
    </div>
  )
}

const UnionCareListPage = memo(function UnionCareListPage() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<'visit' | 'circumstance' | 'fund' | 'ballot'>('visit')

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="relative mb-2 px-0.5">
          <div className="flex gap-4 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab('visit')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'visit'
                ? 'text-red-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {t.union.care.visitTab}
              </span>
              {activeTab === 'visit' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('circumstance')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'circumstance'
                ? 'text-red-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {t.union.care.situationTab}
              </span>
              {activeTab === 'circumstance' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('fund')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'fund'
                ? 'text-red-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {t.union.care.goldHeartTab}
              </span>
              {activeTab === 'fund' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('ballot')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'ballot'
                ? 'text-red-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {t.union.care.ratingTab}
              </span>
              {activeTab === 'ballot' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          {activeTab === 'visit' && <UnionVisitTab />}
          {activeTab === 'circumstance' && <UnionSituationTab />}
          {activeTab === 'fund' && <UnionGoldHeartFundTab />}
          {activeTab === 'ballot' && <UnionRatingTab />}
        </div>
      </div>
    </>
  )
})

export default UnionCareListPage
