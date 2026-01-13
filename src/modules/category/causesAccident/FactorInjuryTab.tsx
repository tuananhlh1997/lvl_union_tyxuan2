import React, { useState, useEffect, useMemo } from 'react'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type FactorInjury } from './factorInjuryApi'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useFactorsInjury, useExportFactorsInjuryExcel } from './factorInjuryHooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddFactorInjuryDialog from './AddFactorInjuryDialog'
import EditFactorInjuryDialog from './EditFactorInjuryDialog'
import DeleteFactorInjuryDialog from './DeleteFactorInjuryDialog'

const ITEMS_PER_PAGE = 50

export default function FactorInjuryTab() {
  const { toast } = useToast()
  const { data: factorsInjury = [], isLoading, refetch } = useFactorsInjury()
  const exportMutation = useExportFactorsInjuryExcel()
  const { data: permissions } = useCurrentUserPermissions('DM-TNLD')
  const [searchText, setSearchText] = useSessionStorage('factorInjury_searchText', '')
  const [filteredData, setFilteredData] = useState<FactorInjury[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<FactorInjury | null>(null)

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  useEffect(() => {
    const filtered = factorsInjury.filter(item => {
      const search = searchText.toLowerCase()
      return (
        (item.factors_Contributing_Injury_ID || '').toLowerCase().includes(search) ||
        (item.factors_Contributing_Injury_Name || '').toLowerCase().includes(search) ||
        (item.remark || '').toLowerCase().includes(search)
      )
    })
    setFilteredData(filtered)
  }, [searchText, factorsInjury])

  const handleRefreshData = async () => {
    await refetch()
  }

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      toast({ title: 'Lỗi', description: 'Không có dữ liệu để xuất', variant: 'destructive' })
      return
    }
    try {
      const exportData = filteredData.map(f => ({
        factors_Contributing_Injury_ID: f.factors_Contributing_Injury_ID,
        factors_Contributing_Injury_Name: f.factors_Contributing_Injury_Name,
        remark: f.remark,
      }))
      await exportMutation.mutateAsync(exportData)
      toast({ title: 'Thành công', description: 'Xuất Excel thành công', variant: 'success' })
    } catch {
      toast({ title: 'Lỗi', description: 'Xuất Excel thất bại', variant: 'destructive' })
    }
  }

  const handleDelete = (item: FactorInjury) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">Thao tác</span>
    </div>
  )

  const columns: ColDef<FactorInjury>[] = useMemo(() => [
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
    { field: 'factors_Contributing_Injury_ID', headerName: 'Mã', width: 150, pinned: 'left', filter: true },
    { field: 'factors_Contributing_Injury_Name', headerName: 'Tên Yếu Tố Thiết Bị', width: 300, pinned: 'left', filter: true },
    { field: 'remark', headerName: 'Ghi Chú', width: 250, filter: true },
  ], [canEdit, canDelete])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-3 items-center">
            <input
              type="text"
              placeholder="Tìm theo mã, tên yếu tố thiết bị..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64"
            />
          </div>
          <div className="flex gap-1.5">
            <Button onClick={() => setShowAddModal(true)} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white" disabled={!canAdd}>
              Thêm
            </Button>
            <Button onClick={handleExportExcel} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white" disabled={filteredData.length === 0 || exportMutation.isPending || !canExport}>
              {exportMutation.isPending ? 'Đang xuất...' : 'Xuất'}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Đang tải...</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            rowData={filteredData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
          />
        )}

        <AddFactorInjuryDialog open={showAddModal} onOpenChange={setShowAddModal} onSuccess={handleRefreshData} />
        <EditFactorInjuryDialog open={showEditModal} onOpenChange={setShowEditModal} onSuccess={handleRefreshData} data={selectedItem} />
        <DeleteFactorInjuryDialog open={showDeleteModal} onOpenChange={setShowDeleteModal} onSuccess={handleRefreshData} data={selectedItem} />
      </div>
    </>
  )
}
