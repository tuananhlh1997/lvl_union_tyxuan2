import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { getMenusApi, type Menu } from './api'
import { Combobox } from '@/components/ui/combobox'

interface AddPermissionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  existingMenuIds: string[]
  onAdd: (menu: Menu) => void
  selectedRoleName?: string
}

export function AddPermissionDialog({ open, onOpenChange, existingMenuIds, onAdd, selectedRoleName }: AddPermissionDialogProps) {
  const [menus, setMenus] = useState<Menu[]>([])
  const [selectedMenuId, setSelectedMenuId] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      loadMenus()
    }
  }, [open])

  const loadMenus = async () => {
    try {
      setLoading(true)
      const res = await getMenusApi()
      setMenus(res.data.data || [])
    } catch (err) {
      console.error('Failed to load menus:', err)
    } finally {
      setLoading(false)
    }
  }

  const availableMenus = menus.filter(m => !existingMenuIds.includes(m.menu_ID))

  const handleAdd = () => {
    const menu = menus.find(m => m.menu_ID === selectedMenuId)
    if (menu) {
      const isAdmin = selectedRoleName === 'Quản trị viên'
      const menuWithPermissions = isAdmin
        ? { ...menu, can_View: true, can_Add: true, can_Edit: true, can_Delete: true, can_Report: true, can_Export: true }
        : menu
      onAdd(menuWithPermissions as any)
      setSelectedMenuId('')
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm Quyền</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Chọn Menu</label>
            <Combobox
              options={availableMenus.map(m => ({ value: m.menu_ID, label: m.menu_Name }))}
              value={selectedMenuId}
              onValueChange={setSelectedMenuId}
              placeholder="Chọn menu..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={handleAdd} disabled={!selectedMenuId || loading}>
            Thêm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
