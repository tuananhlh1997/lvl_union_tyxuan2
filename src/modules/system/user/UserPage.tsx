import { useState, useEffect, useMemo } from 'react'
import { type User } from './api'
import { Button } from '@/components/ui/button'
import { Download, Plus } from 'lucide-react'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useUsers, useDeleteUser, useToggleLockUser } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import AddUserDialog from './AddUserDialog'
import EditUserDialog from './EditUserDialog'

const ITEMS_PER_PAGE = 50

export default function UserPage() {
  const currentUser = useAuthStore((s) => s.user)
  const { toast } = useToast()
  const { data: users = [], isLoading } = useUsers()
  const deleteUserMutation = useDeleteUser()
  const toggleLockMutation = useToggleLockUser()
  const { data: permissions } = useCurrentUserPermissions('HT-ND')
  const [searchTerm, setSearchTerm] = useSessionStorage('user_searchTerm', '')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deleteConfirmUserId, setDeleteConfirmUserId] = useState<string | null>(null)
  const [lockConfirmUserId, setLockConfirmUserId] = useState<string | null>(null)
  const [filteredData, setFilteredData] = useState<User[]>([])

  const canAdd = permissions?.can_Add ?? true
  const canEdit = permissions?.can_Edit ?? true
  const canDelete = permissions?.can_Delete ?? true

  useEffect(() => {
    const filtered = users.filter((user: User) =>
      user.user_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredData(filtered)
  }, [searchTerm, users])

  const handleDelete = (user_ID: string) => {
    setDeleteConfirmUserId(user_ID)
  }

  const confirmDelete = async () => {
    if (!deleteConfirmUserId) return
    try {
      const res = await deleteUserMutation.mutateAsync(deleteConfirmUserId)
      toast({
        title: 'Thành công',
        description: res.data?.messageVi || 'Xóa người dùng thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa người dùng thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setDeleteConfirmUserId(null)
    }
  }

  const handleToggleLock = (user: User) => {
    setLockConfirmUserId(user.user_ID)
  }

  const confirmToggleLock = async () => {
    if (!lockConfirmUserId) return
    const user = users.find((u: User) => u.user_ID === lockConfirmUserId)
    if (!user) return
    try {
      await toggleLockMutation.mutateAsync({ user_ID: lockConfirmUserId, is_Lock: !user.is_Lock })
      toast({
        title: 'Thành công',
        description: user.is_Lock ? 'Mở khóa người dùng thành công' : 'Khóa người dùng thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thao tác thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setLockConfirmUserId(null)
    }
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">Thao tác</span>
    </div>
  )

  const columns: ColDef<User>[] = useMemo(() => [
    {
      headerComponent: ColumnHeaderComponent,
      width: 150,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button
            onClick={() => { setEditingUser(params.data); setShowEditModal(true); }}
            disabled={!canEdit}
            className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Sửa"
          >
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => handleToggleLock(params.data)}
            disabled={toggleLockMutation.isPending || currentUser?.user_ID === params.data.user_ID}
            className="p-1 rounded hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title={params.data.is_Lock ? 'Mở khóa' : 'Khóa'}
          >
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {params.data.is_Lock ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              )}
            </svg>
          </button>
          <button
            onClick={() => handleDelete(params.data.user_ID)}
            disabled={!canDelete}
            className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Xóa"
          >
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      ),
    },
    { field: 'user_ID', headerName: 'Mã Người Dùng', width: 150, pinned: 'left', filter: true },
    { field: 'fullName', headerName: 'Họ Và Tên', width: 200, pinned: 'left', filter: true },
    {
      field: 'is_Admin',
      headerName: 'Quản Trị Viên',
      width: 130,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${params.value ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
          {params.value ? 'Có' : 'Không'}
        </span>
      ),
    },
    {
      field: 'start_Date',
      headerName: 'Ngày Bắt Đầu',
      width: 120,
      filter: true,
      valueFormatter: (params) => new Date(params.value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    },
    { field: 'roles', headerName: 'Vai Trò', width: 150, filter: true, valueFormatter: (params) => params.value || '-' },
    {
      field: 'is_Lock',
      headerName: 'Trạng Thái',
      width: 120,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${params.value ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          {params.value ? 'Khóa' : 'Hoạt Động'}
        </span>
      ),
    },
  ], [canEdit, canDelete, currentUser, toggleLockMutation.isPending])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      {deleteConfirmUserId && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="rounded-lg shadow-lg p-6 max-w-sm bg-white">
              <h2 className="text-lg font-bold mb-4">Xác nhận xóa</h2>
              <p className="text-sm mb-6 text-gray-700">
                Bạn có chắc chắn muốn xóa người dùng{' '}
                <strong>{users.find((u: User) => u.user_ID === deleteConfirmUserId)?.fullName}</strong>?
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteConfirmUserId(null)}
                  disabled={deleteUserMutation.isPending}
                  className="!px-3 !py-1.5 !h-8 !text-xs"
                >
                  Hủy
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={confirmDelete}
                  disabled={deleteUserMutation.isPending}
                  className="!px-3 !py-1.5 !h-8 !text-xs"
                >
                  {deleteUserMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
      {lockConfirmUserId && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="rounded-lg shadow-lg p-6 max-w-sm bg-white">
              <h2 className="text-lg font-bold mb-4">Xác nhận</h2>
              <p className="text-sm mb-6 text-gray-700">
                Bạn có chắc chắn muốn {users.find((u: User) => u.user_ID === lockConfirmUserId)?.is_Lock ? 'mở khóa' : 'khóa'} tài khoản{' '}
                <strong>{users.find((u: User) => u.user_ID === lockConfirmUserId)?.fullName}</strong>?
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLockConfirmUserId(null)}
                  disabled={toggleLockMutation.isPending}
                  className="!px-3 !py-1.5 !h-8 !text-xs"
                >
                  Hủy
                </Button>
                <Button
                  size="sm"
                  onClick={confirmToggleLock}
                  disabled={toggleLockMutation.isPending}
                  className="!px-3 !py-1.5 !h-8 !text-xs"
                >
                  {toggleLockMutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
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
          <Button
            onClick={() => setShowModal(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
            disabled={!canAdd}
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Thêm
          </Button>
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
            rowData={filteredData}
            columnDefs={columns}
            paginationPageSize={ITEMS_PER_PAGE}
          />
        )}

        <AddUserDialog open={showModal} onOpenChange={setShowModal} />
        <EditUserDialog open={showEditModal} user={editingUser} onOpenChange={setShowEditModal} />
      </div>
    </>
  )
}
