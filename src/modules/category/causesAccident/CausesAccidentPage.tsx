import React, { useState, useEffect, useMemo } from 'react'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { type CausesAccident } from './api'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useCausesAccidents, useExportCausesAccidentsExcel } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddCausesAccidentDialog from './AddCausesAccidentDialog'
import EditCausesAccidentDialog from './EditCausesAccidentDialog'
import DeleteCausesAccidentDialog from './DeleteCausesAccidentDialog'
import FactorInjuryTab from './FactorInjuryTab'

const ITEMS_PER_PAGE = 50

export default function CausesAccidentPage() {
  const { toast } = useToast()
  const { data: causesAccidents = [], isLoading, refetch } = useCausesAccidents()
  const exportMutation = useExportCausesAccidentsExcel()
  const { data: permissions } = useCurrentUserPermissions('DM-TNLD')
  const [activeTab, setActiveTab] = useState<'causes' | 'factors'>('causes')
  const [searchText, setSearchText] = useSessionStorage('causesAccident_searchText', '')
  const [filteredData, setFilteredData] = useState<CausesAccident[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<CausesAccident | null>(null)

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  useEffect(() => {
    const filtered = causesAccidents.filter(item => {
      const search = searchText.toLowerCase()
      return (
        (item.causes_Accident_ID || '').toLowerCase().includes(search) ||
        (item.causes_Accident_Name || '').toLowerCase().includes(search) ||
        (item.type_Accident || '').toLowerCase().includes(search)
      )
    })
    setFilteredData(filtered)
  }, [searchText, causesAccidents])

  const handleRefreshData = async () => {
    await refetch()
  }

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      toast({ title: 'Lỗi', description: 'Không có dữ liệu để xuất', variant: 'destructive' })
      return
    }
    try {
      const exportData = filteredData.map(c => ({
        causes_Accident_ID: c.causes_Accident_ID,
        causes_Accident_Name: c.causes_Accident_Name,
        type_Accident: c.type_Accident,
        type_Accident_Detail: c.type_Accident_Detail,
      }))
      await exportMutation.mutateAsync(exportData)
      toast({ title: 'Thành công', description: 'Xuất Excel thành công', variant: 'success' })
    } catch {
      toast({ title: 'Lỗi', description: 'Xuất Excel thất bại', variant: 'destructive' })
    }
  }

  const handleDelete = (item: CausesAccident) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">Thao tác</span>
    </div>
  )

  const columns: ColDef<CausesAccident>[] = useMemo(() => [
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
    { field: 'causes_Accident_ID', headerName: 'Mã', width: 120, pinned: 'left', filter: true },
    { field: 'causes_Accident_Name', headerName: 'Tên Nguyên Nhân', width: 250, pinned: 'left', filter: true },
    { field: 'type_Job', headerName: 'Mã Công Việc', width: 150, filter: true },
    { field: 'type_Accident', headerName: 'Loại Tai Nạn', width: 150, filter: true },
    { field: 'type_Accident_Detail', headerName: 'Chi Tiết Loại Tai Nạn', width: 180, filter: true },
  ], [canEdit, canDelete])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="relative mb-2 px-0.5">
          <div className="flex gap-4 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab('causes')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${
                activeTab === 'causes' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Nguyên Nhân Tai Nạn
              </span>
              {activeTab === 'causes' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('factors')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${
                activeTab === 'factors' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Yếu Tố Thiết Bị
              </span>
              {activeTab === 'factors' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
          </div>
        </div>

        {activeTab === 'causes' ? (
          <>
            <div className="flex justify-between items-center mb-1 pb-1 gap-2">
              <div className="flex gap-3 items-center">
                <input
                  type="text"
                  placeholder="Tìm theo mã, tên nguyên nhân..."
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

            <AddCausesAccidentDialog open={showAddModal} onOpenChange={setShowAddModal} onSuccess={handleRefreshData} />
            <EditCausesAccidentDialog open={showEditModal} onOpenChange={setShowEditModal} onSuccess={handleRefreshData} data={selectedItem} />
            <DeleteCausesAccidentDialog open={showDeleteModal} onOpenChange={setShowDeleteModal} onSuccess={handleRefreshData} data={selectedItem} />
          </>
        ) : (
          <FactorInjuryTab />
        )}
      </div>
    </>
  )
}
