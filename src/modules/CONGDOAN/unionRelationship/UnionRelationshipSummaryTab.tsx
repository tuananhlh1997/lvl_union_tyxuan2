import { useState, useMemo, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Download, Loader2, Search } from 'lucide-react'
import { getUnionRelationshipSummaryApi, type UnionRelationshipSummary } from './UnionRelationshipSummaryApi'
import { toast } from '@/components/ui/use-toast'
import { exportToExcel } from '@/shared/utils/excelExport'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'

const ITEMS_PER_PAGE = 50
const currentYear = new Date().getFullYear()

import { useLanguage } from '@/shared/i18n/useLanguage'

export default function UnionRelationshipSummaryTab() {
  const { t } = useLanguage()
  const [startYear, setStartYear] = useState(currentYear.toString())
  const [endYear, setEndYear] = useState(currentYear.toString())
  const [displayedData, setDisplayedData] = useState<UnionRelationshipSummary[]>([])
  const [searchTrigger, setSearchTrigger] = useState(0)
  const [searchStartYear, setSearchStartYear] = useState('')
  const [searchEndYear, setSearchEndYear] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const [activeSearchQuery, setActiveSearchQuery] = useState('')

  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const { data: summaryList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionRelationshipSummary', searchTrigger],
    queryFn: async () => {
      const response = await getUnionRelationshipSummaryApi(Number(searchStartYear), Number(searchEndYear))
      return response.data.data || []
    },
    enabled: searchTrigger > 0,
  })

  const filteredData = useMemo(() => {
    if (searchTrigger === 0) return []
    return summaryList.filter(item => {
      const search = activeSearchQuery.toLowerCase()
      return (
        (item.person_ID || '').toLowerCase().includes(search) ||
        (item.person_Name || '').toLowerCase().includes(search) ||
        (item.tenChongVo || '').toLowerCase().includes(search) ||
        (item.tenCon || '').toLowerCase().includes(search)
      )
    })
  }, [activeSearchQuery, summaryList, searchTrigger])

  const columns: ColDef<UnionRelationshipSummary>[] = useMemo(() => [
    {
      headerName: t.union.relationship.columns.stt,
      width: 60,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      sortable: false,
      filter: false,
      valueGetter: (params: any) => params.node?.rowIndex ? params.node.rowIndex + 1 : 1,
    },
    { field: 'person_ID', headerName: t.union.relationship.columns.personId, width: 100, filter: true },
    { field: 'person_Name', headerName: t.union.relationship.columns.personName, width: 150, filter: true },
    { field: 'department_Current', headerName: t.union.relationship.columns.department, width: 120, filter: true },
    { field: 'tenChongVo', headerName: t.union.relationship.columns.spouseName, width: 150, filter: true },
    { field: 'homie_ID', headerName: t.union.relationship.columns.householdId, width: 100, filter: true },
    { field: 'tenCon', headerName: t.union.relationship.columns.childName, width: 150, filter: true },
    { field: 'namSinh', headerName: t.union.relationship.columns.birthYear, width: 100, filter: true },
    { field: 'remark', headerName: t.union.relationship.columns.remark, width: 150, filter: true },
  ], [t])

  const handleSearch = () => {
    if (Number(startYear) > Number(endYear)) {
      toast({
        title: t.union.common.error,
        description: t.union.relationship.messages.startYearGreaterThanEnd,
        variant: 'destructive',
      })
      return
    }

    setActiveSearchQuery(searchInput)

    // Chỉ gọi API khi thay đổi năm hoặc chưa tìm kiếm lần nào
    if (startYear !== searchStartYear || endYear !== searchEndYear || searchTrigger === 0) {
      setSearchStartYear(startYear)
      setSearchEndYear(endYear)
      setSearchTrigger(prev => prev + 1)
    }
  }

  const handleExportExcel = async () => {
    const dataToExport = displayedData.length > 0 ? displayedData : filteredData
    if (dataToExport.length === 0) {
      toast({
        title: t.union.common.error,
        description: t.union.relationship.messages.noDataToExport,
        variant: 'destructive',
      })
      return
    }
    setIsExporting(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    try {
      const dataWithSTT = dataToExport.map((item, index) => ({
        ...item,
        STT: index + 1
      }))
      const columnsData: any[] = [
        { field: 'STT', headerName: 'STT', width: 60 },
        ...columns
          .filter(col => col.field && (col.field as string) !== 'STT')
          .map(col => ({
            field: col.field,
            headerName: col.headerName || col.field,
            width: col.width || 100,
          }))
      ]
      const savedConfig = useExcelConfigStore.getState().config || undefined
      const buffer = await exportToExcel(dataWithSTT as any, columnsData, 'Báo Cáo Mối Quan Hệ', savedConfig)
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `BaoCaoMoiQuanHe_${searchStartYear}_${searchEndYear}_${new Date().toISOString().split('T')[0]}.xlsx`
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

  useEffect(() => {
    setDisplayedData([])
  }, [startYear, endYear])

  return (
    <>
      {isExporting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{t.union.common.exporting}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <label className="text-xs font-medium text-gray-700">{t.union.relationship.labels.fromBirthYear}:</label>
            <div className="w-24">
              <Combobox
                options={yearOptions}
                value={startYear}
                onValueChange={setStartYear}
                placeholder={t.union.relationship.labels.selectYear}
                compact
                width="w-full"
              />
            </div>
            <label className="text-xs font-medium text-gray-700">{t.union.relationship.labels.toBirthYear}:</label>
            <div className="w-24">
              <Combobox
                options={yearOptions}
                value={endYear}
                onValueChange={setEndYear}
                placeholder={t.union.relationship.labels.selectYear}
                compact
                width="w-full"
              />
            </div>
            <input
              type="text"
              placeholder={t.union.common.search}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-48"
            />
            <Button
              onClick={handleSearch}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
              disabled={isLoading}
            >
              <Search className="h-3.5 w-3.5 mr-1" />
              {isLoading ? t.union.common.loading : t.union.common.searchButton}
            </Button>
          </div>
          <Button
            onClick={handleExportExcel}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={filteredData.length === 0 || isExporting}
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            {isExporting ? t.union.common.exporting : t.union.common.exportExcel}
          </Button>
        </div>

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.union.common.loading}</p>
            </div>
          </div>
        ) : searchTrigger === 0 ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.union.relationship.messages.pleaseSelectYearSearch}</p>
            </div>
          </div>
        ) : filteredData.length > 0 ? (
          <>
            <StandardDataTable
              rowData={filteredData}
              columnDefs={columns}
              paginationPageSize={ITEMS_PER_PAGE}
              onFilterChanged={(data) => setDisplayedData(data)}
            />
            <div className="p-1 flex gap-3 bg-gradient-to-r from-blue-50 to-green-50 border-t-2 border-gray-300 rounded-b">
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
                <span className="text-xs font-bold text-gray-700">{t.union.common.total}</span>
                <span className="text-sm font-bold text-blue-600">{(displayedData.length > 0 ? displayedData : filteredData).length.toLocaleString('vi-VN')}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.union.common.noData}</p>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
