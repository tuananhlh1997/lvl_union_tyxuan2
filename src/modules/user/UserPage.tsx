import { useState } from 'react'
import { type User } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import AddUserDialog from './AddUserDialog'
import EditUserDialog from './EditUserDialog'
import { useToast } from '@/components/ui/use-toast'
import { useUsers, useDeleteUser, useToggleLockUser } from './hooks'
import { useAuthStore } from '../auth/authStore'

export default function UserPage() {
  const currentUser = useAuthStore((s) => s.user)
  const { language } = useLanguage()
  const { toast } = useToast()
  const { data: users = [], isLoading: loading, error } = useUsers()
  const deleteUserMutation = useDeleteUser()
  const toggleLockMutation = useToggleLockUser()

  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deleteConfirmUserId, setDeleteConfirmUserId] = useState<string | null>(null)
  const [lockConfirmUserId, setLockConfirmUserId] = useState<string | null>(null)

  const filteredUsers = users.filter((user: User) =>
    user.user_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : 'Xóa người dùng thất bại')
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
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : 'Thao tác thất bại')
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setLockConfirmUserId(null)
    }
  }

  return (
    <>
      {deleteConfirmUserId && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm">
              <h2 className="text-lg font-bold mb-4">Xác nhận xóa</h2>
              <p className="text-sm text-gray-700 mb-6">Bạn có chắc chắn muốn xóa người dùng <strong>{users.find((u: User) => u.user_ID === deleteConfirmUserId)?.fullName}</strong>?</p>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setDeleteConfirmUserId(null)} disabled={deleteUserMutation.isPending}>
                  Hủy
                </Button>
                <Button size="sm" variant="destructive" onClick={confirmDelete} disabled={deleteUserMutation.isPending}>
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
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm">
              <h2 className="text-lg font-bold mb-4">Xác nhận</h2>
              <p className="text-sm text-gray-700 mb-6">Bạn có chắc chắn muốn {users.find((u: User) => u.user_ID === lockConfirmUserId)?.is_Lock ? 'mở khóa' : 'khóa'} tài khoản <strong>{users.find((u: User) => u.user_ID === lockConfirmUserId)?.fullName}</strong>?</p>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setLockConfirmUserId(null)} disabled={toggleLockMutation.isPending}>
                  Hủy
                </Button>
                <Button size="sm" onClick={confirmToggleLock} disabled={toggleLockMutation.isPending}>
                  {toggleLockMutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0.3rem', paddingBottom: '1.5rem' }}>
        <div className="flex justify-between items-center mb-2 pb-2">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
          />
          <Button onClick={() => setShowModal(true)} size="sm" className="!bg-blue-600 hover:!bg-blue-700 !text-white">
            Thêm Người Dùng
          </Button>
        </div>

        {error && (
          <div className="mb-2 p-4 bg-red-50 border border-red-200 text-red-700 rounded">
            {error instanceof Error ? error.message : 'Failed to load users'}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">Đang tải...</div>
        ) : (
          <div className="bg-white rounded-lg shadow flex-1 overflow-hidden flex flex-col">
            <div className="overflow-auto flex-1">
              <Table className="text-xs">
                <TableHeader className="sticky top-0 bg-white z-10 border-t border-b border-gray-200">
                  <TableRow>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Mã Người Dùng</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Họ Và Tên</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Quản Trị Viên</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Ngày Bắt Đầu</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Vai Trò</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Trạng Thái</TableHead>
                    <TableHead className="bg-white text-black font-bold px-2 py-1.5">Hành Động</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user: User) => (
                    <TableRow key={user.user_ID}>
                      <TableCell className="px-2 py-1.5">{user.user_ID}</TableCell>
                      <TableCell className="px-2 py-1.5">{user.fullName}</TableCell>
                      <TableCell className="px-2 py-1.5">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${user.is_Admin ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                          {user.is_Admin ? 'Có' : 'Không'}
                        </span>
                      </TableCell>
                      <TableCell className="px-2 py-1.5">{new Date(user.start_Date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}</TableCell>
                      <TableCell className="px-2 py-1.5">{user.roles || '-'}</TableCell>
                      <TableCell className="px-2 py-1.5">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${user.is_Lock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                          {user.is_Lock ? 'Khóa' : 'Hoạt Động'}
                        </span>
                      </TableCell>
                      <TableCell className="px-2 py-1.5 flex gap-1">
                        <button
                          className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
                          onClick={() => {
                            setEditingUser(user)
                            setShowEditModal(true)
                          }}
                        >
                          Sửa
                        </button>
                        <button
                          className={`px-2 py-1 text-xs font-medium border rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                            user.is_Lock
                              ? 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100'
                              : 'bg-yellow-50 text-yellow-600 border-yellow-200 hover:bg-yellow-100'
                          }`}
                          onClick={() => handleToggleLock(user)}
                          disabled={toggleLockMutation.isPending || currentUser?.user_ID === user.user_ID}
                        >
                          {toggleLockMutation.isPending ? '...' : user.is_Lock ? 'Mở' : 'Khóa'}
                        </button>
                        <button
                          className="px-2 py-1 text-xs font-medium bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={() => handleDelete(user.user_ID)}
                          disabled={deleteUserMutation.isPending}
                        >
                          {deleteUserMutation.isPending ? 'Xóa...' : 'Xóa'}
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <AddUserDialog open={showModal} onOpenChange={setShowModal} />
        <EditUserDialog open={showEditModal} user={editingUser} onOpenChange={setShowEditModal} />
      </div>
    </>
  )
}
