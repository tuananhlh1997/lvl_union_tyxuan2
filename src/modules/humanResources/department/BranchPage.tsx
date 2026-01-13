import { useState, useMemo, useEffect } from 'react'
import { useBranches, useExportBranchExcel } from './departmentHooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { Branch } from './departmentApi'
import AddBranchDialog from './AddBranchDialog'
import EditBranchDialog from './EditBranchDialog'
import DeleteBranchDialog from './DeleteBranchDialog'

const ActionButtons = ({ onEdit, onDelete, canEdit, canDelete }: any) => (
  <div className="flex gap-1 justify-center items-center">
    <button onClick={onEdit} disabled={!canEdit} className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Sửa">
      <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
    </button>
    <button onClick={onDelete} disabled={!canDelete} className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed" title="Xóa">
      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
    </button>
  </div>
)

export default function BranchPage() {
  const { toast } = useToast()
  const { data: branches = [], isLoading, refetch } = useBranches()
  const exportMutation = useExportBranchExcel()
  const { data: permissions } = useCurrentUserPermissions('NS-CNNX')
  const [searchText, setSearchText] = useSessionStorage('branch_searchText', '')
  const [filteredData, setFilteredData] = useState<Branch[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<Branch | null>(null)

  const { can_Export: canExport = false, can_Add: canAdd = false, can_Edit: canEdit = false, can_Delete: canDelete = false } = permissions || {}

  useEffect(() => {
    const search = searchText.toLowerCase()
    setFilteredData(branches.filter(item => 
      (item.branch_ID || '').toLowerCase().includes(search) ||
      (item.branch_Name || '').toLowerCase().includes(search)
    ))
  }, [searchText, branches])

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      toast({ title: 'Lỗi', description: 'Không có dữ liệu để xuất', variant: 'destructive' })
      return
    }
    try {
      await exportMutation.mutateAsync(filteredData)
      toast({ title: 'Thành công', description: 'Xuất Excel thành công', variant: 'success' })
    } catch {
      toast({ title: 'Lỗi', description: 'Xuất Excel thất bại', variant: 'destructive' })
    }
  }

  const columns: ColDef[] = useMemo(() => [
    {
      headerComponent: () => <div className="flex items-center justify-center w-full h-full px-1"><span className="text-xs font-bold">Thao tác</span></div>,
      width: 80,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => <ActionButtons onEdit={() => { setSelectedItem(params.data); setShowEditModal(true); }} onDelete={() => { setSelectedItem(params.data); setShowDeleteModal(true); }} canEdit={canEdit} canDelete={canDelete} />,
    },
    { field: 'branch_ID', headerName: 'Mã Ngành', width: 120, filter: true, pinned: 'left' },
    { field: 'branch_Name', headerName: 'Tên Ngành', width: 200, filter: true },
  ], [canEdit, canDelete])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white">
        <div className="flex justify-between items-center mb-1 gap-2">
          <input
            type="text"
            placeholder="Tìm theo mã, tên ngành..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-56"
          />
          <div className="flex gap-1">
            <Button onClick={() => setShowAddModal(true)} size="sm" className="!px-2 !py-0.5 !h-7 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white" disabled={!canAdd}>Thêm</Button>
            <Button onClick={handleExportExcel} size="sm" className="!px-2 !py-0.5 !h-7 !text-xs !bg-green-600 hover:!bg-green-700 !text-white" disabled={filteredData.length === 0 || exportMutation.isPending || !canExport}>
              {exportMutation.isPending ? 'Đang xuất...' : 'Xuất'}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500"><p>Đang tải...</p></div>
          </div>
        ) : (
          <StandardDataTable rowData={filteredData} columnDefs={columns} paginationPageSize={50} />
        )}

        <AddBranchDialog open={showAddModal} onOpenChange={setShowAddModal} onSuccess={refetch} />
        <EditBranchDialog open={showEditModal} onOpenChange={setShowEditModal} onSuccess={refetch} data={selectedItem} />
        <DeleteBranchDialog open={showDeleteModal} onOpenChange={setShowDeleteModal} onSuccess={refetch} data={selectedItem} />
      </div>
    </>
  )
}
