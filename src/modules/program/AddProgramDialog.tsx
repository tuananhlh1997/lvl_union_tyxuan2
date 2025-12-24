import { useState, useEffect, useMemo } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { type WebMenu, type CreateMenuData } from './api'
import { Combobox } from '@/components/ui/combobox'
import { useToast } from '@/components/ui/use-toast'
import { useCreateMenu } from './hooks'

interface AddProgramDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  menus: WebMenu[]
}

export default function AddProgramDialog({ open, onOpenChange, menus }: AddProgramDialogProps) {
  const { toast } = useToast()
  const createMenuMutation = useCreateMenu()
  const [formData, setFormData] = useState<CreateMenuData & { menu_ID: string; menu_Level: number }>({
    menu_ID: '',
    menu_Name: '',
    menu_Name_EN: '',
    parent_ID: null,
    path: '',
    icon: '',
    menu_Level: 1,
    sort_Order: 0,
    is_Active: true,
  })
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    setFormData(prev => {
      const updated = { ...prev, [name]: newValue }
      if (name === 'menu_Level' && parseInt(value) <= 1) {
        updated.parent_ID = null
      }
      return updated
    })
  }

  const handleMenuLevelChange = (value: string) => {
    const menuLevel = parseInt(value)
    setFormData(prev => ({
      ...prev,
      menu_Level: menuLevel,
      parent_ID: menuLevel <= 1 ? null : prev.parent_ID
    }))
  }

  const handleSubmit = async () => {
    if (!formData.menu_ID.trim()) {
      setError('Vui lòng nhập mã chương trình')
      return
    }
    if (!formData.menu_Name || !formData.menu_Name_EN) {
      setError('Vui lòng nhập tên chương trình')
      return
    }
    if (formData.parent_ID && formData.menu_ID.trim() === formData.parent_ID.trim()) {
      setError('Mã chương trình không thể trùng với Parent ID')
      return
    }
    if (!formData.parent_ID && formData.menu_Level > 1) {
      setError('Vui lòng chọn chương trình cha')
      return
    }
    try {
      setError(null)
      const res = await createMenuMutation.mutateAsync(formData)
      toast({
        title: 'Thành công',
        description: res.data?.messageVi || 'Thêm chương trình thành công',
        variant: 'success',
      })
      onOpenChange(false)
      setFormData({
        menu_ID: '',
        menu_Name: '',
        menu_Name_EN: '',
        parent_ID: null,
        path: '',
        icon: '',
        menu_Level: 1,
        sort_Order: 0,
        is_Active: true,
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : 'Thêm chương trình thất bại')
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const parentMenus = menus.filter(m => m.menu_Level === formData.menu_Level - 1)

  const nextSortOrder = useMemo(() => {
    const menuLevel = Number(formData.menu_Level)
    if (menuLevel === 1) {
      const topLevelMenus = menus.filter(menu => menu.menu_Level === 1)
      const maxOrder = topLevelMenus.reduce((max, menu) => Math.max(max, menu.sort_Order || 0), 0)
      return maxOrder + 1
    }
    if (!formData.parent_ID) return 1
    const siblingMenus = menus.filter(menu => menu.parent_ID === formData.parent_ID && menu.menu_Level === menuLevel)
    const maxOrder = siblingMenus.reduce((max, menu) => Math.max(max, menu.sort_Order || 0), 0)
    return maxOrder + 1
  }, [menus, formData.menu_Level, formData.parent_ID])

  useEffect(() => {
    setFormData(prev => ({ ...prev, sort_Order: nextSortOrder }))
  }, [nextSortOrder])

  useEffect(() => {
    if (open) {
      setError(null)
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Thêm Chương Trình</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {error && <div className="p-2 bg-red-50 border border-red-200 text-red-700 rounded text-sm">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Mã Chương Trình *</label>
              <input
                type="text"
                name="menu_ID"
                value={formData.menu_ID}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
                placeholder="VD: NS"
                disabled={createMenuMutation.isPending}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Cấp Độ *</label>
              <Combobox
                options={[
                  { value: '1', label: 'Cấp 1' },
                  { value: '2', label: 'Cấp 2' },
                  { value: '3', label: 'Cấp 3' },
                  { value: '4', label: 'Cấp 4' },
                ]}
                value={String(formData.menu_Level)}
                onValueChange={handleMenuLevelChange}
                placeholder="Chọn cấp độ..."
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Tên Chương Trình (VI) *</label>
            <input
              type="text"
              name="menu_Name"
              value={formData.menu_Name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
              placeholder="VD: Nhân sự"
              disabled={createMenuMutation.isPending}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Tên Chương Trình (EN) *</label>
            <input
              type="text"
              name="menu_Name_EN"
              value={formData.menu_Name_EN}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
              placeholder="VD: HR"
              disabled={createMenuMutation.isPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Chương Trình Cha</label>
              <select
                name="parent_ID"
                value={formData.parent_ID || ''}
                onChange={handleChange}
                disabled={createMenuMutation.isPending || formData.menu_Level <= 1}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
              >
                <option value="">{formData.menu_Level <= 1 ? 'Menu cấp cao nhất' : 'Chọn chương trình cha'}</option>
                {parentMenus.map(menu => (
                  <option key={menu.menu_ID} value={menu.menu_ID}>
                    {menu.menu_ID} - {menu.menu_Name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Thứ Tự</label>
              <input
                type="number"
                name="sort_Order"
                value={formData.sort_Order}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
                disabled={createMenuMutation.isPending}
                readOnly
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Đường Dẫn</label>
              <input
                type="text"
                name="path"
                value={formData.path || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
                placeholder="/hr"
                disabled={createMenuMutation.isPending}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Icon</label>
              <input
                type="text"
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
                placeholder="VD: users (xem https://lucide.dev/icons/)"
                disabled={createMenuMutation.isPending}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="is_Active"
              checked={formData.is_Active}
              onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300 text-blue-600"
              disabled={createMenuMutation.isPending}
            />
            <label className="text-sm font-medium text-gray-700">Kích hoạt</label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => {
            setFormData({
              menu_ID: '',
              menu_Name: '',
              menu_Name_EN: '',
              parent_ID: null,
              path: '',
              icon: '',
              menu_Level: 1,
              sort_Order: 0,
              is_Active: true,
            })
            setError(null)
            onOpenChange(false)
          }} disabled={createMenuMutation.isPending}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={createMenuMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMenuMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
