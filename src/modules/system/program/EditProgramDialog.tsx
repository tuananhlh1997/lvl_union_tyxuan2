import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { type WebMenu, type UpdateMenuData } from './api'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateMenu } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditProgramDialogProps {
  open: boolean
  menu: WebMenu | null
  onOpenChange: (open: boolean) => void
  menus: WebMenu[]
  isDark?: boolean
}

export default function EditProgramDialog({ open, menu, onOpenChange, menus, isDark = false }: EditProgramDialogProps) {
  const { toast } = useToast()
  const { t } = useLanguage()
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
      setError(t.program.nameRequired)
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
        title: t.program.success,
        description: res.data?.messageVi || t.program.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.program.updateFailed)
      toast({
        title: t.program.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3" style={isDark ? { backgroundColor: '#1f2937', borderColor: '#374151' } : {}} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="pb-1">
          <DialogTitle style={isDark ? { color: '#ffffff' } : {}} className="text-base font-bold transition-colors duration-300">{t.program.edit} {t.program.programName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          {error && <div className={`p-2 border rounded text-xs transition-colors ${
            isDark ? 'bg-red-900/20 border-red-700 text-red-200' : 'bg-red-50 border-red-200 text-red-700'
          }`}>{error}</div>}
          
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programCode}</label>
              <input
                type="text"
                value={menu?.menu_ID || ''}
                disabled
                className={`w-full px-2 py-1.5 border rounded text-xs ${isDark ? 'bg-gray-600 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'}`}
              />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.level}</label>
              <input
                type="text"
                value={`Cấp ${formData.menu_Level}`}
                disabled
                className={`w-full px-2 py-1.5 border rounded text-xs ${isDark ? 'bg-gray-600 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'}`}
              />
            </div>
          </div>

          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programName} (VI) *</label>
            <input
              type="text"
              value={formData.menu_Name}
              onChange={(e) => setFormData({ ...formData, menu_Name: e.target.value })}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
              disabled={updateMenuMutation.isPending}
            />
          </div>

          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programName} (EN) *</label>
            <input
              type="text"
              value={formData.menu_Name_EN}
              onChange={(e) => setFormData({ ...formData, menu_Name_EN: e.target.value })}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
              disabled={updateMenuMutation.isPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.programName} Cha</label>
              <input
                type="text"
                value={formData.parent_ID ? menus.find(m => m.menu_ID === formData.parent_ID)?.menu_Name || formData.parent_ID : 'Menu cấp cao nhất'}
                disabled
                className={`w-full px-2 py-1.5 border rounded text-xs ${isDark ? 'bg-gray-600 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'}`}
              />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.sortOrder}</label>
              <input
                type="number"
                value={formData.sort_Order}
                onChange={(e) => setFormData({ ...formData, sort_Order: parseInt(e.target.value) })}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                disabled={updateMenuMutation.isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.path}</label>
              <input
                type="text"
                value={formData.path || ''}
                onChange={(e) => setFormData({ ...formData, path: e.target.value || null })}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                disabled={updateMenuMutation.isPending}
              />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.icon}</label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                  isDark ? 'bg-gray-700 border-gray-600 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
                }`}
                placeholder="users"
                disabled={updateMenuMutation.isPending}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_Active}
              onChange={(e) => setFormData({ ...formData, is_Active: e.target.checked })}
              className={`w-4 h-4 rounded ${isDark ? 'bg-gray-700 border-gray-500' : 'bg-white border-gray-300'} border`}
              disabled={updateMenuMutation.isPending}
            />
            <label className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t.program.active}</label>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={updateMenuMutation.isPending} className="!h-8 !text-xs">
            {t.program.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMenuMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateMenuMutation.isPending ? t.program.updating : t.program.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
