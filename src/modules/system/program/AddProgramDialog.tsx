import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateMenu } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import type { WebMenu, CreateMenuRequest } from './api'
import { ChevronDown } from 'lucide-react'

interface AddProgramDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  menus: WebMenu[]
  parentMenuId?: string | null
  softwareFilter?: string
  onSuccess?: () => void
}

export default function AddProgramDialog({
  open,
  onOpenChange,
  menus,
  parentMenuId,
  softwareFilter = 'HR',
  onSuccess
}: AddProgramDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMenuMutation = useCreateMenu()

  const [formData, setFormData] = useState<CreateMenuRequest>({
    menuId: '',
    menuName: '',
    menuNameEn: '',
    parentId: parentMenuId || null,
    path: '',
    icon: '',
    menuLevel: parentMenuId ? 2 : 1,
    sortOrder: 0,
    software: softwareFilter,
    isActive: true,
  })

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [showParentSelect, setShowParentSelect] = useState(false)
  const menuIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      // Reset form
      if (parentMenuId) {
        const parentMenu = menus.find(m => m.menuId === parentMenuId)
        if (parentMenu) {
          const menuLevel = parentMenu.menuLevel + 1
          const siblingMenus = menus.filter(menu =>
            menu.parentId === parentMenuId && menu.menuLevel === menuLevel
          )
          const maxOrder = siblingMenus.reduce((max, menu) => Math.max(max, menu.sortOrder || 0), 0)

          setFormData({
            menuId: '',
            menuName: '',
            menuNameEn: '',
            parentId: parentMenuId,
            path: '',
            icon: '',
            menuLevel: menuLevel,
            sortOrder: maxOrder + 1,
            software: softwareFilter,
            isActive: true,
          })
        }
      } else {
        const topLevelMenus = menus.filter(menu =>
          menu.menuLevel === 1 && menu.software === softwareFilter
        )
        const maxOrder = topLevelMenus.reduce((max, menu) => Math.max(max, menu.sortOrder || 0), 0)

        setFormData({
          menuId: '',
          menuName: '',
          menuNameEn: '',
          parentId: null,
          path: '',
          icon: '',
          menuLevel: 1,
          sortOrder: maxOrder + 1,
          software: softwareFilter,
          isActive: true,
        })
      }

      setFieldErrors({})
      setShowParentSelect(false)
      createMenuMutation.reset()

      requestAnimationFrame(() => {
        menuIdInputRef.current?.focus()
      })
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.menuId.trim()) errors.menuId = t.program.codeRequired
    if (!formData.menuName.trim()) errors.menuName = t.program.nameRequired
    if (!formData.menuNameEn.trim()) errors.menuNameEn = 'Tên tiếng Anh không được bỏ trống'
    if (formData.parentId && formData.menuId.trim() === formData.parentId.trim()) {
      errors.menuId = 'Mã không thể trùng với Parent ID'
    }
    if (!formData.parentId && formData.menuLevel > 1) {
      errors.parentId = 'Vui lòng chọn chương trình cha'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    try {
      const res = await createMenuMutation.mutateAsync(formData)
      toast({
        title: t.program.success,
        description: res.data?.messageVi || t.program.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess?.()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || t.program.addFailed
      toast({
        title: t.program.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const handleMenuLevelChange = (value: string) => {
    const menuLevel = parseInt(value)
    setFormData(prev => ({
      ...prev,
      menuLevel: menuLevel,
      parentId: menuLevel <= 1 ? null : prev.parentId
    }))
    if (fieldErrors.menuLevel) {
      setFieldErrors(prev => ({ ...prev, menuLevel: '' }))
    }
  }

  // Quick parent menu selection
  const parentMenus = menus.filter(m =>
    m.menuLevel === formData.menuLevel - 1 &&
    m.software === formData.software
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.program.add} {t.program.programName}</DialogTitle></VisuallyHidden>

        {/* Header - Blue Theme */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.program.add} {t.program.programName}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          {/* Row 1: Code + Level */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.program.programCode} <span className="text-red-500">*</span>
              </label>
              <input
                ref={menuIdInputRef}
                type="text"
                placeholder="VD: NS"
                value={formData.menuId}
                onChange={(e) => {
                  setFormData({ ...formData, menuId: e.target.value })
                  if (fieldErrors.menuId) setFieldErrors({ ...fieldErrors, menuId: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.menuId
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.menuId && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.menuId}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.program.level} <span className="text-red-500">*</span>
              </label>
              <select
                value={String(formData.menuLevel)}
                onChange={(e) => handleMenuLevelChange(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
              >
                <option value="1">Cấp 1</option>
                <option value="2">Cấp 2</option>
                <option value="3">Cấp 3</option>
                <option value="4">Cấp 4</option>
              </select>
            </div>
          </div>

          {/* Row 2: Vietnamese Name */}
          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              {t.program.programName} (VI) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="VD: Nhân sự"
              value={formData.menuName}
              onChange={(e) => {
                setFormData({ ...formData, menuName: e.target.value })
                if (fieldErrors.menuName) setFieldErrors({ ...fieldErrors, menuName: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.menuName
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.menuName && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.menuName}</p>}
          </div>

          {/* Row 3: English Name */}
          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              {t.program.programName} (EN) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="VD: HR"
              value={formData.menuNameEn}
              onChange={(e) => {
                setFormData({ ...formData, menuNameEn: e.target.value })
                if (fieldErrors.menuNameEn) setFieldErrors({ ...fieldErrors, menuNameEn: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.menuNameEn
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.menuNameEn && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.menuNameEn}</p>}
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
                  className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 text-left flex items-center justify-between ${fieldErrors.parentId
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-300 hover:border-gray-400'
                    }`}
                >
                  <span className={formData.parentId ? 'text-gray-900' : 'text-gray-400'}>
                    {formData.parentId
                      ? `${formData.parentId} - ${menus.find(m => m.menuId === formData.parentId)?.menuName}`
                      : 'Chọn chương trình cha...'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>

                {showParentSelect && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowParentSelect(false)} />
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {parentMenus.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-gray-400">Không có menu cha</div>
                      ) : (
                        parentMenus.map(menu => (
                          <button
                            key={menu.menuId}
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, parentId: menu.menuId })
                              setShowParentSelect(false)
                              if (fieldErrors.parentId) setFieldErrors({ ...fieldErrors, parentId: '' })
                            }}
                            className="w-full px-3 py-2 text-left text-xs hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-0"
                          >
                            <div className="font-medium text-gray-900">{menu.menuId}</div>
                            <div className="text-gray-500">{menu.menuName}</div>
                          </button>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>
              {fieldErrors.parentId && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.parentId}</p>}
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
                value={formData.sortOrder}
                onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded bg-gray-50 focus:outline-none"
                readOnly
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
              onChange={(e) => setFormData({ ...formData, path: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>

          {/* Row 7: Active Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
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
            disabled={createMenuMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {createMenuMutation.isPending ? t.program.adding : t.program.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
