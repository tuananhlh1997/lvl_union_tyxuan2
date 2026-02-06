import { useState, useEffect } from 'react'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { type WebMenu, type UpdateMenuData } from './api'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateMenu } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { ChevronDown } from 'lucide-react'

interface EditProgramDialogProps {
  open: boolean
  menu: WebMenu | null
  onOpenChange: (open: boolean) => void
  menus: WebMenu[]
  isDark?: boolean
  onSuccess?: () => void
}

export default function EditProgramDialog({ open, menu, onOpenChange, menus, isDark = false, onSuccess }: EditProgramDialogProps) {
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
    software: 'HR',
    is_Active: true,
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [showParentSelect, setShowParentSelect] = useState(false)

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
        software: menu.software,
        is_Active: menu.is_Active,
      })
      setFieldErrors({})
      setShowParentSelect(false)
    }
  }, [menu, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.menu_Name.trim()) errors.menu_Name = t.program.nameRequired
    if (!formData.menu_Name_EN.trim()) errors.menu_Name_EN = 'Tên tiếng Anh không được bỏ trống'

    // Validate parent - prevent selecting self or children as parent (basic check)
    if (formData.parent_ID && menu?.menu_ID === formData.parent_ID) {
      errors.parent_ID = 'Không thể chọn chính mình làm cha'
    }

    if (!formData.parent_ID && formData.menu_Level > 1) {
      errors.parent_ID = 'Vui lòng chọn chương trình cha'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!menu || !validateForm()) return

    try {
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
      onSuccess?.()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || t.program.updateFailed
      toast({
        title: t.program.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  // Filter parent menus:
  // 1. Must become level-1 of current item (so parent level = current level - 1)
  // 2. Same software
  // 3. Prevent selecting self (handled partially in validation, but good to filter out)
  const parentMenus = menus.filter(m =>
    m.menu_Level === formData.menu_Level - 1 &&
    m.software === formData.software &&
    m.menu_ID !== menu?.menu_ID
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.program.edit} {t.program.programName}</DialogTitle></VisuallyHidden>

        {/* Header - Blue Theme */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.program.edit} {t.program.programName}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          {fieldErrors.general && (
            <div className="p-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
              {fieldErrors.general}
            </div>
          )}

          {/* Row 1: Code + Level (Read Only) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.program.programCode}
              </label>
              <input
                type="text"
                value={menu?.menu_ID || ''}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.program.level}
              </label>
              <input
                type="text"
                value={`Cấp ${formData.menu_Level}`}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Row 2: Vietnamese Name */}
          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              {t.program.programName} (VI) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.menu_Name}
              onChange={(e) => {
                setFormData({ ...formData, menu_Name: e.target.value })
                if (fieldErrors.menu_Name) setFieldErrors({ ...fieldErrors, menu_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.menu_Name
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.menu_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.menu_Name}</p>}
          </div>

          {/* Row 3: English Name */}
          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              {t.program.programName} (EN) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.menu_Name_EN}
              onChange={(e) => {
                setFormData({ ...formData, menu_Name_EN: e.target.value })
                if (fieldErrors.menu_Name_EN) setFieldErrors({ ...fieldErrors, menu_Name_EN: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.menu_Name_EN
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.menu_Name_EN && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.menu_Name_EN}</p>}
          </div>

          {/* Row 4: Parent Menu - Quick Selection */}
          {formData.menu_Level > 1 && (
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.program.programName} Cha <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowParentSelect(!showParentSelect)}
                  className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 text-left flex items-center justify-between ${fieldErrors.parent_ID
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-300 hover:border-gray-400'
                    }`}
                >
                  <span className={formData.parent_ID ? 'text-gray-900' : 'text-gray-400'}>
                    {formData.parent_ID
                      ? `${formData.parent_ID} - ${menus.find(m => m.menu_ID === formData.parent_ID)?.menu_Name}`
                      : 'Chọn chương trình cha...'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>

                {showParentSelect && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowParentSelect(false)} />
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {parentMenus.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-gray-400">Không có menu cha phù hợp</div>
                      ) : (
                        parentMenus.map(menu => (
                          <button
                            key={menu.menu_ID}
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, parent_ID: menu.menu_ID })
                              setShowParentSelect(false)
                              if (fieldErrors.parent_ID) setFieldErrors({ ...fieldErrors, parent_ID: '' })
                            }}
                            className="w-full px-3 py-2 text-left text-xs hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-0"
                          >
                            <div className="font-medium text-gray-900">{menu.menu_ID}</div>
                            <div className="text-gray-500">{menu.menu_Name}</div>
                          </button>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>
              {fieldErrors.parent_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.parent_ID}</p>}
            </div>
          )}

          {/* Row 5: Software + Sort Order */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Software</label>
              <select
                value={formData.software}
                onChange={(e) => setFormData({ ...formData, software: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
              >
                <option value="HR">HR</option>
                <option value="CD">CD</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.program.sortOrder}</label>
              <input
                type="number"
                value={formData.sort_Order}
                onChange={(e) => setFormData({ ...formData, sort_Order: parseInt(e.target.value) || 0 })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded bg-gray-50 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 6: Path */}
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.program.path}</label>
            <input
              type="text"
              placeholder="/hr/personnel"
              value={formData.path || ''}
              onChange={(e) => setFormData({ ...formData, path: e.target.value || null })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>

          {/* Row 7: Active Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              checked={formData.is_Active}
              onChange={(e) => setFormData({ ...formData, is_Active: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300"
            />
            <label className="text-xs text-gray-700">{t.program.active}</label>
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-7 px-3 text-xs"
          >
            {t.program.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={updateMenuMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {updateMenuMutation.isPending ? t.program.updating : t.program.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
