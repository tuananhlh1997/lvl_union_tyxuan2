import { useState, useMemo } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Edit, Download, Loader2 } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'
import { getUnionMoneyApi, checkUnionMoneyApi, addUnionMoneyApi, deleteUnionMoneyApi, updateUnionMoneyPersonApi, type UnionMoneyData } from './api'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import ListFilter from '@/shared/components/ListFilter'
import { useLanguage } from '@/shared/i18n/useLanguage'
import UnionMoneyDialog from './UnionMoneyDialog'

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

export default function UnionMoneyListPage() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const [month, setMonth] = useSessionStorage('unionMoney_month', String(currentMonth).padStart(2, '0'))
  const [year, setYear] = useSessionStorage('unionMoney_year', String(currentYear))
  const [hasSearched, setHasSearched] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const [dialogMode, setDialogMode] = useState<'add' | 'update'>('add')
  // Removed local form state since it's now in the dialog component
  // const [money, setMoney] = useState('0') 
  // const [otherMoney, setOtherMoney] = useState('0')
  // const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [dialogMessage, setDialogMessage] = useState('')
  const [selectedRow, setSelectedRow] = useState<UnionMoneyData | null>(null)
  const [dialogInitialData, setDialogInitialData] = useState<{ money: number, otherMoney: number, personName?: string, message?: string }>({ money: 0, otherMoney: 0 })

  const [isExporting, setIsExporting] = useState(false)

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, '0'),
    label: `${t.union.money.labels.month} ${i + 1}`
  }))

  const yearOptions = Array.from({ length: 5 }, (_, i) => {
    const y = currentYear - i
    return { value: String(y), label: String(y) }
  })

  const { data: unionMoneyList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionMoney', month, year],
    queryFn: async () => {
      const formattedDate = `${month}-${year}`
      const response = await getUnionMoneyApi(formattedDate)
      return Array.isArray(response.data.data) ? response.data.data : []
    },
    enabled: false,
  })

  const submitMutation = useMutation({
    mutationFn: async (data: { money: number, otherMoney: number }) => {
      const formattedDate = `${month}-${year}`
      const payload = {
        monthYear: formattedDate,
        personKey: selectedRow?.person_ID || '',
        unionMoney: data.money,
        otherMoney: data.otherMoney,
      }
      return updateUnionMoneyPersonApi(payload)
    },
    onSuccess: () => {
      setShowDialog(false)
      setSelectedRow(null)
      refetch()
    },
  })

  const columns: ColDef<UnionMoneyData>[] = useMemo(() => [
    {
      headerName: t.union.money.columns.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    {
      headerName: t.union.money.columns.actions,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => {
              setSelectedRow(params.data)
              setDialogMode('update')
              setDialogInitialData({
                money: params.data.union_Money || 0,
                otherMoney: params.data.other_Money || 0,
                personName: params.data.person_Name,
                message: `${t.union.money.dialog.updateTitle} ${params.data.person_Name}`
              })
              setShowDialog(true)
            }}
            className="p-1 rounded hover:bg-yellow-100"
            title={t.union.common.edit}
          >
            <Edit className="w-4 h-4 text-yellow-600" />
          </button>
        </div>
      )
    },
    { field: 'person_ID', headerName: t.union.money.columns.personId, width: 100, filter: true },
    { field: 'person_Name', headerName: t.union.money.columns.personName, width: 180, filter: true },
    { field: 'department_Current', headerName: t.union.money.columns.department, width: 120, filter: true },
    { field: 'decided_Number', headerName: t.union.money.columns.decidedNumber, width: 120, filter: true },
    { field: 'nation_Name', headerName: t.union.money.columns.nation, width: 100, filter: ListFilter },
    {
      field: 'birthday',
      headerName: t.union.money.columns.birthday,
      width: 120,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    {
      field: 'date_Join_Union',
      headerName: t.union.money.columns.joinDate,
      width: 140,
      filter: true,
      valueFormatter: (params) => formatDate(params.value)
    },
    {
      field: 'union_Money',
      headerName: t.union.money.columns.unionMoney,
      width: 120,
      filter: true,
      valueFormatter: (params) => params.value?.toLocaleString('vi-VN') || '0'
    },
    {
      field: 'other_Money',
      headerName: t.union.money.columns.otherMoney,
      width: 120,
      filter: true,
      valueFormatter: (params) => params.value?.toLocaleString('vi-VN') || '0'
    },
    { field: 'signed', headerName: t.union.money.columns.signed, width: 80, filter: true },
    { field: 'remark', headerName: t.union.money.columns.remark, width: 200, filter: true },
  ], [t])

  const handleCheck = async () => {
    try {
      const formattedDate = `${month}-${year}`
      // const checkResponse = await checkUnionMoneyApi(formattedDate) // Logic check seems unnecessary for just opening dialog, kept for compatibility if needed or removed

      setDialogMode('add')
      setDialogInitialData({
        money: 0,
        otherMoney: 0,
        message: `${t.union.money.dialog.createMessage} ${month}/${year}`
      })
      setShowDialog(true)
    } catch (error) {
      console.error('Error checking union money:', error)
    }
  }

  const handleSearch = async () => {
    const formattedDate = `${month}-${year}`
    await getUnionMoneyApi(formattedDate)
    setHasSearched(true)
    refetch()
  }

  const handleExport = async () => {
    if (unionMoneyList.length === 0) {
      toast({
        title: t.union.common.error,
        description: t.union.common.noDataToExport,
        variant: 'destructive',
      })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = unionMoneyList.map((item, index) => ({ ...item, stt: index + 1 }))
      const columnsData = [
        { field: 'stt', headerName: t.union.money.columns.stt, width: 60 },
        { field: 'person_ID', headerName: t.union.money.columns.personId, width: 100 },
        { field: 'person_Name', headerName: t.union.money.columns.personName, width: 180 },
        { field: 'department_Current', headerName: t.union.money.columns.department, width: 120 },
        { field: 'decided_Number', headerName: t.union.money.columns.decidedNumber, width: 120 },
        { field: 'nation_Name', headerName: t.union.money.columns.nation, width: 100 },
        { field: 'birthday', headerName: t.union.money.columns.birthday, width: 120 },
        { field: 'date_Join_Union', headerName: t.union.money.columns.joinDate, width: 140 },
        { field: 'union_Money', headerName: t.union.money.columns.unionMoney, width: 120 },
        { field: 'other_Money', headerName: t.union.money.columns.otherMoney, width: 120 },
        { field: 'signed', headerName: t.union.money.columns.signed, width: 80 },
        { field: 'remark', headerName: t.union.money.columns.remark, width: 200 },
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT, columnsData, t.union.money.title, savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `DoanPhi_${month}-${year}_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast({
        title: t.union.common.success,
        description: t.union.common.exportSuccess,
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: t.union.common.error,
        description: t.union.common.exportFailed,
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const [isProcessing, setIsProcessing] = useState(false)

  const handleDialogSubmit = async (data: { money: string, otherMoney: string }) => {
    setIsProcessing(true)
    if (dialogMode === 'add') {
      const formattedDate = `${month}-${year}`
      try {
        const checkResponse = await checkUnionMoneyApi(formattedDate)
        if (checkResponse.data.data) {
          await deleteUnionMoneyApi(formattedDate)
        }
        const payload = {
          monthYear: formattedDate,
          money: Number(data.money),
          otherMoney: Number(data.otherMoney),
        }
        await addUnionMoneyApi(payload)
        setShowDialog(false)
        await refetch()
        toast({ title: t.union.common.success, description: t.union.money.messages.createSuccess, variant: 'success' })
      } catch (err: any) {
        toast({ title: t.union.common.error, description: err?.response?.data?.messageVi || err?.message || t.union.money.messages.createFailed, variant: 'destructive' })
      } finally {
        setIsProcessing(false)
      }
    } else {
      submitMutation.mutate({ money: Number(data.money), otherMoney: Number(data.otherMoney) }, {
        onSettled: () => setIsProcessing(false)
      })
    }
  }

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white relative p-2">
        {(isExporting || isLoading) && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">{isExporting ? t.union.common.exporting : t.union.common.loading}</span>
            </div>
          </div>
        )}

        {/* Loading Overlay */}

        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <div className="w-32">
              <Combobox
                options={monthOptions}
                value={month}
                onValueChange={setMonth}
                placeholder={t.union.money.labels.month}
                compact
                width="w-32"
              />
            </div>
            <div className="w-24">
              <Combobox
                options={yearOptions}
                value={year}
                onValueChange={setYear}
                placeholder={t.union.money.labels.year}
                compact
                width="w-24"
              />
            </div>
            <Button
              onClick={handleCheck}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
            >
              {t.union.money.buttons.createList}
            </Button>
            <Button
              onClick={handleSearch}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
              disabled={isLoading}
            >
              {isLoading ? t.union.common.loading : t.union.common.searchButton}
            </Button>
          </div>
          <div className="flex gap-1.5">
            <Button
              onClick={handleExport}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={unionMoneyList.length === 0 || isExporting}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? t.union.common.exporting : t.union.common.exportExcel}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.loading}</p>
          </div>
        ) : !hasSearched ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.money.messages.selectMonthYear}</p>
          </div>
        ) : unionMoneyList.length > 0 ? (
          <StandardDataTable
            rowData={unionMoneyList}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>{t.union.common.noData}</p>
          </div>
        )}
      </div >

      <UnionMoneyDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        mode={dialogMode}
        initialData={dialogInitialData}
        onSubmit={handleDialogSubmit}
        isLoading={isProcessing || submitMutation.isPending}
      />
    </>
  )
}
