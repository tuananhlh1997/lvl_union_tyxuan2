import { useState, useEffect } from 'react'
import { type UpdateUserData, type User } from './api'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateUser, useRoles } from './hooks'

interface EditUserDialogProps {
  open: boolean
  user: User | null
  onOpenChange: (open: boolean) => void
}

export default function EditUserDialog({ open, user, onOpenChange }: EditUserDialogProps) {
  const { toast } = useToast()
  const { data: roles = [] } = useRoles()
  const updateMutation = useUpdateUser()
  const [formData, setFormData] = useState<UpdateUserData>({
    fullName: '',
    is_Admin: false,
    create_User: '',
    roles: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open && user) {
      setFormData({
        fullName: user.fullName,
        is_Admin: user.is_Admin,
        create_User: '',
        roles: user.roles || '',
      })
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [open, user])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.fullName.trim()) errors.fullName = 'Họ và tên không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const res = await updateMutation.mutateAsync({
        user_ID: user!.user_ID,
        data: formData,
      })
      toast({
        title: 'Thành công',
        description: res.data?.messageVi || 'Cập nhật người dùng thành công',
        variant: 'success',
      })
      onOpenChange(false)
      setFieldErrors({})
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : 'Cập nhật người dùng thất bại')
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-4" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-2">
          <DialogTitle className="text-lg font-bold">Sửa Người Dùng</DialogTitle>
        </DialogHeader>

        <div className="space-y-2.5">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Mã Người Dùng</label>
            <input
              type="text"
              disabled
              value={user?.user_ID || ''}
              className="w-full px-2.5 py-2 border border-gray-300 rounded text-sm bg-gray-100 text-gray-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Họ Và Tên <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Họ và tên"
              value={formData.fullName}
              onChange={(e) => {
                setFormData({ ...formData, fullName: e.target.value })
                if (fieldErrors.fullName) setFieldErrors({ ...fieldErrors, fullName: '' })
              }}
              className={`w-full px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                fieldErrors.fullName ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.fullName && <p className="text-red-500 text-xs mt-1">{fieldErrors.fullName}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Vai Trò</label>
            <Combobox
              options={roles.map((role) => ({ value: role.role_ID, label: role.role_Name }))}
              value={formData.roles}
              onValueChange={(value) => setFormData({ ...formData, roles: value })}
              placeholder="Chọn vai trò..."
            />
          </div>
          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="is_admin"
              checked={formData.is_Admin}
              onChange={(e) => setFormData({ ...formData, is_Admin: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-1 focus:ring-gray-400"
            />
            <label htmlFor="is_admin" className="text-sm font-medium text-gray-700">
              Quản Trị Viên
            </label>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-4">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }}>
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
