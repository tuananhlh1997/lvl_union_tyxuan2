import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateDepartment, useFactories, useBranches } from './departmentHooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { translations } from '@/shared/i18n/translations'
import { useAuthStore } from '@/modules/auth/authStore'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox } from '@/components/ui/combobox'
import { type Department } from './departmentApi'

interface AddDepartmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: Department) => void
}

export default function AddDepartmentDialog({ open, onOpenChange, onSuccess }: AddDepartmentDialogProps) {
  const { toast } = useToast()
  const { language } = useLanguage()
  const t = translations[language].department
  const createMutation = useCreateDepartment()
  const user = useAuthStore((s) => s.user)
  const { data: factories = [] } = useFactories()
  const { data: branches = [] } = useBranches()
  const [formData, setFormData] = useState({
    department_ID: '',
    department_Name: '',
    factory: '',
    factory_Name: '',
    branch_Name: '',
    zones: 'B',
    branch_ID: '',
    floor: '',
    lean: '',
    hide: false,
    department_Quit_Job: false,
    is_Direct: true,
    is_Indirect: false,
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const idInputRef = useRef<HTMLInputElement>(null)

  const factoryOptions = factories.map((factory: string) => ({
    value: factory,
    label: factory,
  }))

  const branchOptions = branches.map((branch, index) => ({
    value: branch.branch_Name,
    label: branch.branch_Name,
    key: `${branch.branch_ID}-${index}`,
  }))

  useEffect(() => {
    if (open) {
      setFormData({
        department_ID: '',
        department_Name: '',
        factory: '',
        factory_Name: '',
        branch_Name: '',
        zones: 'B',
        branch_ID: '',
        floor: '',
        lean: '',
        hide: false,
        department_Quit_Job: false,
        is_Direct: true,
        is_Indirect: false,
      })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => idInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.department_ID.trim()) errors.department_ID = `${t.departmentID} ${t.messages.required}`
    if (!formData.department_Name.trim()) errors.department_Name = `${t.departmentName} ${t.messages.required}`
    if (!formData.factory.trim()) errors.factory = `${t.factory} ${t.messages.required}`
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const { branch_Name, factory_Name, ...submitData } = formData

      const payload = {
        ...submitData,
        floor: submitData.floor ? parseInt(String(submitData.floor)) : null
      }

      const response = await createMutation.mutateAsync(payload)
      toast({
        title: t.messages.addSuccess,
        description: t.messages.addSuccess,
        variant: 'success',
      })

      onOpenChange(false)

      // Manually construct the new item for optimistic update
      onSuccess({
        ...payload,
        // Restore fields we excluded from payload but needed for UI
        branch_Name: branch_Name || '',
        factory_Name: payload.factory || '',
        // Ensure required fields for Department type
        hide: payload.hide ?? false,
        department_Quit_Job: payload.department_Quit_Job ?? false,
        is_Direct: payload.is_Direct ?? false,
        is_Indirect: payload.is_Indirect ?? false,
        zones: payload.zones || '',
        branch_ID: payload.branch_ID || null,
        lean: payload.lean || null
      } as unknown as Department)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || t.messages.addFailed
      toast({
        title: t.messages.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.addTitle}</DialogTitle></VisuallyHidden>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.addTitle}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.departmentID} <span className="text-red-500">*</span></label>
              <input
                ref={idInputRef}
                type="text"
                value={formData.department_ID}
                onChange={(e) => {
                  setFormData({ ...formData, department_ID: e.target.value })
                  if (fieldErrors.department_ID) setFieldErrors({ ...fieldErrors, department_ID: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded hover:border-blue-400 focus:outline-none focus:ring-1 ${fieldErrors.department_ID ? 'border-red-500 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300'
                  }`}
                placeholder="VD: D001"
              />
              {fieldErrors.department_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.department_ID}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.departmentName} <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.department_Name}
                onChange={(e) => {
                  setFormData({ ...formData, department_Name: e.target.value })
                  if (fieldErrors.department_Name) setFieldErrors({ ...fieldErrors, department_Name: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded hover:border-blue-400 focus:outline-none focus:ring-1 ${fieldErrors.department_Name ? 'border-red-500 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300'
                  }`}
                placeholder="VD: Đơn vị A"
              />
              {fieldErrors.department_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.department_Name}</p>}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.factory} <span className="text-red-500">*</span></label>
            <Combobox
              options={factoryOptions}
              value={formData.factory}
              onValueChange={(value) => {
                setFormData({ ...formData, factory: value })
                if (fieldErrors.factory) setFieldErrors({ ...fieldErrors, factory: '' })
              }}
              placeholder={t.chooseFactory}
              compact
              className={`w-full ${fieldErrors.factory ? 'border-red-500' : ''}`}
            />
            {fieldErrors.factory && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.factory}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.branch}</label>
            <Combobox
              options={branchOptions}
              value={formData.branch_Name}
              onValueChange={(value) => {
                const selectedBranch = branches.find(b => b.branch_Name === value)
                setFormData({
                  ...formData,
                  branch_Name: value,
                  branch_ID: selectedBranch?.branch_ID || ''
                })
              }}
              placeholder={t.chooseBranch}
              compact
              allowCustom
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.zone}</label>
              <input
                type="text"
                value={formData.zones}
                onChange={(e) => setFormData({ ...formData, zones: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded hover:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-300"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.floor}</label>
              <Combobox
                options={[
                  { value: '1', label: '1' },
                  { value: '2', label: '2' },
                  { value: '3', label: '3' },
                  { value: '4', label: '4' },
                ]}
                value={formData.floor}
                onValueChange={(value) => setFormData({ ...formData, floor: value })}
                placeholder={t.floor}
                compact
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.lean}</label>
              <input
                type="text"
                value={formData.lean}
                onChange={(e) => setFormData({ ...formData, lean: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded hover:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-gray-100 mt-1">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="chk_hide"
                  checked={formData.hide}
                  onCheckedChange={(checked) => setFormData({ ...formData, hide: !!checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="chk_hide" className="text-xs text-gray-700 cursor-pointer select-none">{t.hide}</label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="chk_quit"
                  checked={formData.department_Quit_Job}
                  onCheckedChange={(checked) => setFormData({ ...formData, department_Quit_Job: !!checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="chk_quit" className="text-xs text-gray-700 cursor-pointer select-none">{t.quitJob}</label>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="add_direct"
                  name="add_type"
                  checked={formData.is_Direct}
                  onChange={() => setFormData({ ...formData, is_Direct: true, is_Indirect: false })}
                  className="w-4 h-4 cursor-pointer text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="add_direct" className="text-xs text-gray-700 cursor-pointer select-none">{t.direct}</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="add_indirect"
                  name="add_type"
                  checked={formData.is_Indirect}
                  onChange={() => setFormData({ ...formData, is_Direct: false, is_Indirect: true })}
                  className="w-4 h-4 cursor-pointer text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="add_indirect" className="text-xs text-gray-700 cursor-pointer select-none">{t.indirect}</label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">
            {translations[language].user.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.messages.processing : t.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
