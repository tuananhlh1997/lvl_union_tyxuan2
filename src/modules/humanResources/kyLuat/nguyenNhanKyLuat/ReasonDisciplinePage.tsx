import { useState, useMemo } from 'react'
import type { ColDef } from 'ag-grid-community'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { type ReasonDiscipline } from './api'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useReasonDisciplines, useDeleteReasonDiscipline, useExportReasonDisciplinesExcel } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import AddReasonDisciplineDialog from './AddReasonDisciplineDialog'
import EditReasonDisciplineDialog from './EditReasonDisciplineDialog'

const ITEMS_PER_PAGE = 50

export default function ReasonDisciplinePage() {
  const { toast } = useToast()
  const { data: reasonDisciplines = [], isLoading } = useReasonDisciplines()
  const deleteReasonDisciplineMutation = useDeleteReasonDiscipline()
  const exportMutation = useExportReasonDisciplinesExcel()
  const { data: permissions } = useCurrentUserPermissions('NS-KLLD-NNKL')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingReasonDiscipline, setEditingReasonDiscipline] = useState<ReasonDiscipline | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useSessionStorage('reasonDiscipline_searchTerm', '')

  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false
  const canExport = permissions?.can_Export ?? false

  const handleDelete = (reasonId: string) => {
    setDeleteConfirmId(reasonId)
  }

  const handleExportExcel = async () => {
    const exportData = filteredReasonDisciplines.map((reason) => ({
      reason_ID: reason.reason_ID,
      reason_Name: reason.reason_Name,
      remark: reason.remark,
      order_: reason.order_,
    }))
    try {
      await exportMutation.mutateAsync(exportData)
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

  const confirmDelete = async () => {
    if (!deleteConfirmId) return
    try {
      await deleteReasonDisciplineMutation.mutateAsync(deleteConfirmId)
      toast({
        title: 'Thành công',
        description: 'Xóa nguyên nhân kỷ luật thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa nguyên nhân kỷ luật thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setDeleteConfirmId(null)
    }
  }

  const filteredReasonDisciplines = useMemo(() => {
    return reasonDisciplines.filter(
      (reason) =>
        reason.reason_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reason.reason_Name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [reasonDisciplines, searchTerm])

  const columns: ColDef<ReasonDiscipline>[] = useMemo(() => [
    {
      headerName: 'Thao tác',
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => {
        if (!params.data) return null
        return (
          <div className="flex gap-1 justify-center items-center">
            <button
              onClick={() => {
                setEditingReasonDiscipline(params.data)
                setShowEditModal(true)
              }}
              disabled={!canEdit}
              className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Sửa"
            >
              <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => handleDelete(params.data.reason_ID)}
              disabled={!canDelete}
              className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Xóa"
            >
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )
      },
    },
    { field: 'reason_ID', headerName: 'Mã Nguyên Nhân', width: 150, pinned: 'left', filter: true },
    { field: 'reason_Name', headerName: 'Tên Nguyên Nhân', width: 300, filter: true },
    { field: 'order_', headerName: 'Thứ Tự', width: 100, filter: true },
    { field: 'remark', headerName: 'Ghi Chú', width: 250, filter: true, valueFormatter: (params) => params.value || '-' },
  ], [canEdit, canDelete])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      {deleteConfirmId && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="rounded-lg shadow-lg p-6 max-w-sm bg-white">
              <h2 className="text-lg font-bold mb-4">Xác nhận xóa</h2>
              <p className="text-sm mb-6 text-gray-700">
                Bạn có chắc chắn muốn xóa nguyên nhân kỷ luật{' '}
                <strong>
                  {reasonDisciplines.find((d) => d.reason_ID === deleteConfirmId)?.reason_Name}
                </strong>
                ?
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={deleteReasonDisciplineMutation.isPending}
                  className="!px-3 !py-1.5 !h-8 !text-xs"
                >
                  Hủy
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={confirmDelete}
                  disabled={deleteReasonDisciplineMutation.isPending}
                  className="!px-3 !py-1.5 !h-8 !text-xs"
                >
                  {deleteReasonDisciplineMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64"
          />
          <div className="flex gap-1.5">
            <Button
              onClick={() => setShowAddModal(true)}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
              disabled={!canAdd}
            >
              Thêm
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={filteredReasonDisciplines.length === 0 || exportMutation.isPending || !canExport}
            >
              {exportMutation.isPending ? 'Đang xuất...' : 'Xuất'}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p>Đang tải...</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            rowData={filteredReasonDisciplines}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
          />
        )}

        <AddReasonDisciplineDialog
          open={showAddModal}
          onOpenChange={setShowAddModal}
        />
        <EditReasonDisciplineDialog
          open={showEditModal}
          reasonDiscipline={editingReasonDiscipline}
          onOpenChange={setShowEditModal}
        />
      </div>
    </>
  )
}
