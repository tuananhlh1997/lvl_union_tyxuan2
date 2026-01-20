import { useState, useEffect, useMemo } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { type WebMenu, type CreateMenuData } from './api'
import { useToast } from '@/components/ui/use-toast'
import { useCreateMenu } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddProgramDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  menus: WebMenu[]
  isDark?: boolean
  parentMenuId?: string | null
}

export default function AddProgramDialog({ open, onOpenChange, menus, isDark = false, parentMenuId }: AddProgramDialogProps) {
  const { toast } = useToast()
  const { t } = useLanguage()
  const createMenuMutation = useCreateMenu()
  const [formData, setFormData] = useState<CreateMenuData & { menu_ID: string; menu_Level: number }>(({
    menu_ID: '',
    menu_Name: '',
    menu_Name_EN: '',
    parent_ID: parentMenuId || null,
    path: '',
    icon: '',
    menu_Level: parentMenuId ? 2 : 1,
    sort_Order: 0,
    is_Active: true,
  }))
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
      setError(t.program.codeRequired)
      return
    }
    if (!formData.menu_Name || !formData.menu_Name_EN) {
      setError(t.program.nameRequired)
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
        title: t.program.success,
        description: res.data?.messageVi || t.program.addSuccess,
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
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.program.addFailed)
      toast({
        title: t.program.error,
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
      if (parentMenuId) {
        const parentMenu = menus.find(m => m.menu_ID === parentMenuId)
        if (parentMenu) {
          setFormData(prev => ({
            ...prev,
            parent_ID: parentMenuId,
            menu_Level: parentMenu.menu_Level + 1
          }))
        }
      }
    }
  }, [open, parentMenuId, menus])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3" style={isDark ? { backgroundColor: '#1f2937', borderColor: '#374151' } : {}} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="pb-1">
          <DialogTitle style={isDark ? { color: '#ffffff' } : {}} className="text-base font-bold transition-colors duration-300">{t.program.add} {t.program.programName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          {error && <div className={`p-2 border rounded text-xs transition-colors ${
            isDark ? 'bg-red-900/20 border-red-700 text-red-200' : 'bg-red-50 border-red-200 text-red-700'
          }`}>{error}</div>}
          
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programCode} *</label>
              <input
                type="text"
                name="menu_ID"
                value={formData.menu_ID}
                onChange={handleChange}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                placeholder="VD: NS"
                disabled={createMenuMutation.isPending}
              />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.level} *</label>
              <select
                value={String(formData.menu_Level)}
                onChange={(e) => handleMenuLevelChange(e.target.value)}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                disabled={createMenuMutation.isPending}
              >
                <option value="1">Cấp 1</option>
                <option value="2">Cấp 2</option>
                <option value="3">Cấp 3</option>
                <option value="4">Cấp 4</option>
              </select>
            </div>
          </div>

          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programName} (VI) *</label>
            <input
              type="text"
              name="menu_Name"
              value={formData.menu_Name}
              onChange={handleChange}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
              placeholder="VD: Nhân sự"
              disabled={createMenuMutation.isPending}
            />
          </div>

          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programName} (EN) *</label>
            <input
              type="text"
              name="menu_Name_EN"
              value={formData.menu_Name_EN}
              onChange={handleChange}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
              placeholder="VD: HR"
              disabled={createMenuMutation.isPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programName} Cha</label>
              <select
                name="parent_ID"
                value={formData.parent_ID || ''}
                onChange={handleChange}
                disabled={createMenuMutation.isPending || formData.menu_Level <= 1}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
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
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.sortOrder}</label>
              <input
                type="number"
                name="sort_Order"
                value={formData.sort_Order}
                onChange={handleChange}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                disabled={createMenuMutation.isPending}
                readOnly
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.path}</label>
              <input
                type="text"
                name="path"
                value={formData.path || ''}
                onChange={handleChange}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                placeholder="/hr"
                disabled={createMenuMutation.isPending}
              />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.icon}</label>
              <input
                type="text"
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                placeholder="users"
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
              className={`w-4 h-4 rounded ${isDark ? 'bg-gray-700 border-gray-500' : 'bg-white border-gray-300'} border`}
              disabled={createMenuMutation.isPending}
            />
            <label className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.active}</label>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => {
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
          }} disabled={createMenuMutation.isPending} className="!h-8 !text-xs">
            {t.program.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMenuMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createMenuMutation.isPending ? t.program.adding : t.program.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
