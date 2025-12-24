import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { type WebMenu, type UpdateMenuData } from './api'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateMenu } from './hooks'

interface EditProgramDialogProps {
  open: boolean
  menu: WebMenu | null
  onOpenChange: (open: boolean) => void
  menus: WebMenu[]
}

export default function EditProgramDialog({ open, menu, onOpenChange, menus }: EditProgramDialogProps) {
  const { toast } = useToast()
  const updateMenuMutation = useUpdateMenu()
  const [formData, setFormData] = useState<UpdateMenuData & { menu_Level: number }>({
    menu_Name: '',
    menu_Name_EN: '',
    parent_ID: null,
    path: null,
    icon: '',
    menu_Level: 1,
    sort_Order: 0,
    is_Active: true,
  })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (menu && open) {
      setFormData({
        menu_Name: menu.menu_Name,
        menu_Name_EN: menu.menu_Name_EN,
        parent_ID: menu.parent_ID,
        path: menu.path,
        icon: menu.icon,
        menu_Level: menu.menu_Level,
        sort_Order: menu.sort_Order,
        is_Active: menu.is_Active,
      })
      setError(null)
    }
  }, [menu, open])

  const handleSubmit = async () => {
    if (!menu || !formData.menu_Name || !formData.menu_Name_EN) {
      setError('Vui lòng nhập tên chương trình')
      return
    }
    if (!formData.parent_ID && formData.menu_Level > 1) {
      setError('Vui lòng chọn chương trình cha')
      return
    }
    try {
      setError(null)
      const res = await updateMenuMutation.mutateAsync({
        menuId: menu.menu_ID,
        data: formData,
      })
      toast({
        title: 'Thành công',
        description: res.data?.messageVi || 'Cập nhật chương trình thành công',
        variant: 'success',
      })
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : 'Cập nhật chương trình thất bại')
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Sửa Chương Trình</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {error && <div className="p-2 bg-red-50 border border-red-200 text-red-700 rounded text-sm">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Mã Chương Trình</label>
              <input
                type="text"
                value={menu?.menu_ID || ''}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Cấp Độ</label>
              <input
                type="text"
                value={`Cấp ${formData.menu_Level}`}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-100 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Tên Chương Trình (VI) *</label>
            <input
              type="text"
              value={formData.menu_Name}
              onChange={(e) => setFormData({ ...formData, menu_Name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
              disabled={updateMenuMutation.isPending}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Tên Chương Trình (EN) *</label>
            <input
              type="text"
              value={formData.menu_Name_EN}
              onChange={(e) => setFormData({ ...formData, menu_Name_EN: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
              disabled={updateMenuMutation.isPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Chương Trình Cha</label>
              <input
                type="text"
                value={formData.parent_ID ? menus.find(m => m.menu_ID === formData.parent_ID)?.menu_Name || formData.parent_ID : 'Menu cấp cao nhất'}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Thứ Tự</label>
              <input
                type="number"
                value={formData.sort_Order}
                onChange={(e) => setFormData({ ...formData, sort_Order: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
                disabled={updateMenuMutation.isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Đường Dẫn</label>
              <input
                type="text"
                value={formData.path || ''}
                onChange={(e) => setFormData({ ...formData, path: e.target.value || null })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
                disabled={updateMenuMutation.isPending}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Icon</label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
                placeholder="VD: users (xem https://lucide.dev/icons/)"
                disabled={updateMenuMutation.isPending}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_Active}
              onChange={(e) => setFormData({ ...formData, is_Active: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-blue-600"
              disabled={updateMenuMutation.isPending}
            />
            <label className="text-sm font-medium text-gray-700">Kích hoạt</label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={updateMenuMutation.isPending}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={updateMenuMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMenuMutation.isPending ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
