import React, { useState, useEffect, useMemo } from 'react'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type RatingMoney } from './api'
import { Button } from '@/components/ui/button'
import { Download, Plus } from 'lucide-react'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useRatingMoneys, useExportRatingMoneysExcel } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddRatingMoneyDialog from './AddRatingMoneyDialog'
import EditRatingMoneyDialog from './EditRatingMoneyDialog'
import DeleteRatingMoneyDialog from './DeleteRatingMoneyDialog'

const ITEMS_PER_PAGE = 50

export default function RatingMoneyPage() {
  const { toast } = useToast()
  const { language, t } = useLanguage()
  const { data: ratingMoneys = [], isLoading, refetch } = useRatingMoneys()
  const exportMutation = useExportRatingMoneysExcel()
  const { data: permissions } = useCurrentUserPermissions('DM-BBCV')
  const [searchText, setSearchText] = useSessionStorage('ratingMoney_searchText', '')
  const [filteredData, setFilteredData] = useState<RatingMoney[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<RatingMoney | null>(null)

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  useEffect(() => {
    const filtered = ratingMoneys.filter(item => {
      const search = searchText.toLowerCase()
      return (
        (item.rating_ID || '').toLowerCase().includes(search) ||
        (item.position_ID || '').toLowerCase().includes(search) ||
        item.rating_Money.toString().includes(search)
      )
    })
    setFilteredData(filtered)
  }, [searchText, ratingMoneys])

  const handleRefreshData = async () => {
    await refetch()
  }

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      toast({ title: t.ratingMoney.error, description: t.ratingMoney.noData, variant: 'destructive' })
      return
    }
    try {
      const exportData = filteredData.map(rm => ({
        rating_ID: rm.rating_ID,
        position_ID: rm.position_ID,
        rating_Money: rm.rating_Money,
      }))
      await exportMutation.mutateAsync(exportData)
      toast({ title: t.ratingMoney.success, description: t.ratingMoney.exportSuccess, variant: 'success' })
    } catch {
      toast({ title: t.ratingMoney.error, description: t.ratingMoney.exportFailed, variant: 'destructive' })
    }
  }

  const handleDelete = (item: RatingMoney) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const formatDate = (date: string) => {
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = d.getFullYear()
    return `${day}/${month}/${year}`
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">{t.ratingMoney.actions}</span>
    </div>
  )

  const columns: ColDef<RatingMoney>[] = useMemo(() => [
    {
      headerComponent: ColumnHeaderComponent,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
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
    { field: 'rating_ID', headerName: t.ratingMoney.ratingMoneyCode, width: 150, pinned: 'left', filter: true },
    { field: 'position_ID', headerName: t.position.positionCode, width: 150, pinned: 'left', filter: true },
    { field: 'rating_Money', headerName: t.ratingMoney.ratingMoneyName, width: 150, filter: true },
    { field: 'application_Date', headerName: 'Ngày Áp Dụng', width: 150, filter: true, valueFormatter: (params) => formatDate(params.value) },
  ], [canEdit, canDelete, t, language])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-3 items-center">
            <input
              type="text"
              placeholder={t.ratingMoney.search}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64"
            />
          </div>
          <div className="flex gap-1.5">
            <Button onClick={() => setShowAddModal(true)} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white" disabled={!canAdd}>
              <Plus className="h-3.5 w-3.5 mr-1" />
{t.ratingMoney.add}
            </Button>
            <Button onClick={handleExportExcel} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white" disabled={filteredData.length === 0 || exportMutation.isPending || !canExport}>
              <Download className="h-3.5 w-3.5 mr-1" />
{exportMutation.isPending ? t.ratingMoney.exporting : t.ratingMoney.export}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>{t.ratingMoney.loading}</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            rowData={filteredData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
          />
        )}

        <AddRatingMoneyDialog open={showAddModal} onOpenChange={setShowAddModal} onSuccess={handleRefreshData} />
        <EditRatingMoneyDialog open={showEditModal} onOpenChange={setShowEditModal} onSuccess={handleRefreshData} data={selectedItem} />
        <DeleteRatingMoneyDialog open={showDeleteModal} onOpenChange={setShowDeleteModal} onSuccess={handleRefreshData} data={selectedItem} />
      </div>
    </>
  )
}
