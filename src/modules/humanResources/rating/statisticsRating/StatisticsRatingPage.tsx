import { useState, useMemo, useEffect } from 'react'
import { useStatisticsRating, useFactories, useExportStatisticsRatingExcel, useDetailRating } from './statisticsRatingHooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { Combobox } from '@/components/ui/combobox'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'

const ITEMS_PER_PAGE = 50

export default function StatisticsRatingPage() {
  const { toast } = useToast()
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1
  
  const [selectedYear, setSelectedYear] = useSessionStorage('statisticsRating_year', String(currentYear))
  const [selectedMonth, setSelectedMonth] = useSessionStorage('statisticsRating_month', String(currentMonth))
  const [selectedFactory, setSelectedFactory] = useSessionStorage('statisticsRating_factory', '')
  const [isDetail, setIsDetail] = useSessionStorage('statisticsRating_isDetail', 'false')
  const [isManager, setIsManager] = useSessionStorage('statisticsRating_isManager', 'true')
  const [hasSearched, setHasSearched] = useState(false)
  const [showDetailView, setShowDetailView] = useState(false)
  const [appliedParams, setAppliedParams] = useState({
    isDetail: false,
    manager: true,
    year: currentYear,
    month: currentMonth,
    factory: '',
  })

  const { data: factories = [] } = useFactories()
  const { data: permissions } = useCurrentUserPermissions('NS-BB-TKBB')
  const exportMutation = useExportStatisticsRatingExcel()

  const { data: ratings = [], isLoading } = useStatisticsRating(appliedParams, hasSearched)
  const { data: detailRatings = [], isLoading: isDetailLoading } = useDetailRating(
    {
      manager: isManager === 'true',
      year: Number(selectedYear),
      month: Number(selectedMonth),
    },
    showDetailView
  )

  const canExport = permissions?.can_Export ?? false

  const years = Array.from({ length: 10 }, (_, i) => currentYear - i)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  const yearOptions = years.map(year => ({
    value: String(year),
    label: String(year),
  }))

  const monthOptions = months.map(month => ({
    value: String(month),
    label: `Tháng ${month}`,
  }))

  const factoryOptions = factories.map((factory: string) => ({
    value: factory,
    label: factory,
  }))

  const handleSearch = () => {
    if (!selectedFactory) {
      toast({
        title: 'Lỗi',
        description: 'Vui lòng chọn xưởng',
        variant: 'destructive',
      })
      return
    }
    setShowDetailView(false)
    setAppliedParams({
      isDetail: isDetail === 'true',
      manager: isManager === 'true',
      year: Number(selectedYear),
      month: Number(selectedMonth),
      factory: selectedFactory === 'KHUB' ? 'TCTB' : selectedFactory,
    })
    setHasSearched(true)
  }

  const handleExportExcel = async () => {
    try {
      await exportMutation.mutateAsync(ratings)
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

  const handleViewDetail = () => {
    console.log('View detail clicked')
    setShowDetailView(true)
  }

  const formatPercent = (value: any) => {
    if (!value || value === '') return ''
    const num = parseFloat(value)
    if (isNaN(num) || num === 0 || value === '0') return ''
    return parseFloat(num.toFixed(2)).toString()
  }

  const isTotalRow = (params: any) => {
    const deptId = params.data?.department_ID || '';
    const factory = params.data?.factory || '';
    return deptId.includes('TC XƯỞNG') || deptId.includes('總合計') || factory.includes('TC XƯỞNG') || factory.includes('總合計');
  }

  const columns: ColDef[] = useMemo(() => {
    const baseCols: any[] = [
      { field: 'stt', headerName: 'STT', width: 70, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', hide: !appliedParams.isDetail },
      { 
        field: 'department_ID', 
        headerName: 'ĐƠN VỊ\n單位', 
        width: 150, 
        pinned: 'left', 
        filter: true, 
        valueGetter: (params: any) => params.data?.department_ID || params.data?.factory || '',
        cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {}
      },
      { field: 'tongSoNguoi', headerName: 'TỔNG\nSỐ\nNGƯỜI\n總人數', width: 140, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
      {
        headerName: 'Phép',
        headerClass: 'center-aligned-group-header',
        children: [
          {
            headerName: 'OO+CO+RO',
            headerClass: 'center-aligned-group-header',
            children: [
              { field: 'oo', headerName: 'SL\n數量', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
              { field: 'phanTramOO', headerName: '%', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatPercent(params.value), cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : { fontWeight: 'bold' } },
            ]
          },
          {
            headerName: 'OP',
            headerClass: 'center-aligned-group-header',
            children: [
              { field: 'op', headerName: 'SL\n數量', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
              { field: 'phanTramOP', headerName: '%', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatPercent(params.value), cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : { fontWeight: 'bold' } },
            ]
          },
        ]
      },
      {
        headerName: 'ABC  Tháng\n月ABC考核',
        headerClass: 'center-aligned-group-header',
        children: [
          {
            headerName: 'A',
            headerClass: 'center-aligned-group-header',
            children: [
              { field: 'a', headerName: 'SL\n數量', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
              { field: 'phanTramA', headerName: '%', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatPercent(params.value), cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : { fontWeight: 'bold' } },
            ]
          },
          {
            headerName: 'B',
            headerClass: 'center-aligned-group-header',
            children: [
              { field: 'b', headerName: 'SL\n數量', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
              { field: 'phanTramB', headerName: '%', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatPercent(params.value), cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : { fontWeight: 'bold' } },
            ]
          },
          {
            headerName: 'C/D',
            headerClass: 'center-aligned-group-header',
            children: [
              { field: 'c_D', headerName: 'SL\n數量', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
              { field: 'phanTramC_D', headerName: '%', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatPercent(params.value), cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : { fontWeight: 'bold' } },
            ]
          },
          {
            headerName: 'OX',
            headerClass: 'center-aligned-group-header',
            children: [
              { field: 'ox', headerName: 'SL\n數量', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
              { field: 'phanTramOX', headerName: '%', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatPercent(params.value), cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : { fontWeight: 'bold' } },
            ]
          },
          {
            headerName: 'HS',
            headerClass: 'center-aligned-group-header',
            children: [
              { field: 'hs', headerName: 'SL\n數量', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : {} },
              { field: 'phanTramHS', headerName: '%', width: 80, cellClass: 'ag-center-aligned', headerClass: 'ag-center-aligned', valueFormatter: (params: any) => formatPercent(params.value), cellStyle: (params: any) => isTotalRow(params) ? { backgroundColor: '#90EE90', color: 'red', fontWeight: 'bold' } : { fontWeight: 'bold' } },
            ]
          },
        ]
      },
    ]
    return baseCols
  }, [appliedParams.isDetail])

  useEffect(() => {
    // CSS centering is working correctly
  }, [hasSearched, ratings])

  const totalRow = useMemo(() => {
    if (ratings.length === 0) return null
    
    const total: any = {
      department_ID: 'TỔNG XƯờNG',
      tongSoNguoi: 0,
      oo: 0,
      phanTramOO: 0,
      op: 0,
      phanTramOP: 0,
      a: 0,
      phanTramA: 0,
      b: 0,
      phanTramB: 0,
      c_D: 0,
      phanTramC_D: 0,
      ox: 0,
      phanTramOX: 0,
      hs: 0,
      phanTramHS: 0,
    }

    ratings.forEach((row: any) => {
      total.tongSoNguoi += Number(row.tongSoNguoi) || 0
      total.oo += Number(row.oo) || 0
      total.op += Number(row.op) || 0
      total.a += Number(row.a) || 0
      total.b += Number(row.b) || 0
      total.c_D += Number(row.c_D) || 0
      total.ox += Number(row.ox) || 0
      total.hs += Number(row.hs) || 0
    })

    // Calculate percentages
    if (total.tongSoNguoi > 0) {
      total.phanTramOO = ((total.oo / total.tongSoNguoi) * 100).toFixed(2)
      total.phanTramOP = ((total.op / total.tongSoNguoi) * 100).toFixed(2)
      total.phanTramA = ((total.a / total.tongSoNguoi) * 100).toFixed(2)
      total.phanTramB = ((total.b / total.tongSoNguoi) * 100).toFixed(2)
      total.phanTramC_D = ((total.c_D / total.tongSoNguoi) * 100).toFixed(2)
      total.phanTramOX = ((total.ox / total.tongSoNguoi) * 100).toFixed(2)
      total.phanTramHS = ((total.hs / total.tongSoNguoi) * 100).toFixed(2)
    }

    return total
  }, [ratings])

  return (
    <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
      <style>{TABLE_HEADER_STYLE}</style>
      <style>{`
        .center-aligned-group-header .ag-header-cell-comp-wrapper {
          justify-content: center !important;
        }
        .center-aligned-group-header .ag-header-group-cell-label {
          justify-content: center !important;
        }
        .center-aligned-group-header {
          border-right: 1px solid var(--ag-border-color, #babfc7) !important;
        }
        .center-aligned-group-header .ag-header-group-text {
          font-size: 13px !important;
          font-weight: 600 !important;
        }
        .ag-header-cell-text {
          white-space: pre-line !important;
        }
      `}</style>
      <div className="flex justify-between items-center mb-1 pb-1 gap-2">
        <div className="flex gap-2 items-center">
          <div className="w-24">
            <Combobox
              compact
              options={yearOptions}
              value={selectedYear}
              onValueChange={setSelectedYear}
              placeholder="Chọn năm"
            />
          </div>
          <div className="w-28">
            <Combobox
              compact
              options={monthOptions}
              value={selectedMonth}
              onValueChange={setSelectedMonth}
              placeholder="Chọn tháng"
            />
          </div>
          <div className="w-32">
            <div className={isDetail === 'true' ? 'opacity-50 pointer-events-none' : ''}>
              <Combobox
                compact
                options={factoryOptions}
                value={selectedFactory}
                onValueChange={setSelectedFactory}
                placeholder="Chọn xưởng"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isDetail === 'true'}
                onChange={(e) => {
                  const checked = e.target.checked
                  setIsDetail(checked ? 'true' : 'false')
                  if (checked) {
                    setSelectedFactory('KHUB')
                  }
                }}
                className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
              />
              <span className="text-xs text-gray-700 whitespace-nowrap">Bình bầu chi tiết</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isDetail === 'false'}
                onChange={(e) => setIsDetail(e.target.checked ? 'false' : 'true')}
                className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
              />
              <span className="text-xs text-gray-700 whitespace-nowrap">Bình bầu tổng hợp</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isManager === 'true'}
                onChange={(e) => setIsManager(e.target.checked ? 'true' : 'false')}
                className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
              />
              <span className="text-xs text-gray-700 whitespace-nowrap">Quản lý</span>
            </label>
          </div>
          <Button
            onClick={handleSearch}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            Tìm
          </Button>
          {isDetail === 'false' && selectedFactory === 'KHUB' && (
            <Button
              onClick={handleViewDetail}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-purple-600 hover:!bg-purple-700 !text-white"
            >
              Xem chi tiết
            </Button>
          )}
        </div>
        <div className="flex gap-2 items-center">
          <Button
            onClick={handleExportExcel}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
            disabled={!canExport || ratings.length === 0 || exportMutation.isPending}
          >
            {exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}
          </Button>
        </div>
      </div>
      {isLoading || isDetailLoading ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Đang tải...</p>
          </div>
        </div>
      ) : !hasSearched ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          <p>Vui lòng chọn điều kiện và nhấn Tìm để xem dữ liệu</p>
        </div>
      ) : showDetailView ? (
        <StandardDataTable
          rowData={detailRatings}
          columnDefs={columns}
          pagination={false}
        />
      ) : (
        <StandardDataTable
          rowData={ratings}
          columnDefs={columns}
          pagination={false}
        />
      )}
    </div>
  )
}
