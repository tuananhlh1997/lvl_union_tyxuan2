import { useState, useEffect, useRef } from 'react'
import { type Department } from './departmentApi'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateDepartment, useFactories, useBranches } from './departmentHooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox } from '@/components/ui/combobox'

interface EditDepartmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Department) => void
  data: Department | null
}

export default function EditDepartmentDialog({ open, onOpenChange, onSuccess, data }: EditDepartmentDialogProps) {
  const { toast } = useToast()
  const updateMutation = useUpdateDepartment()
  const user = useAuthStore((s) => s.user)
  const { data: factories = [] } = useFactories()
  const { data: branches = [] } = useBranches()
  const [formData, setFormData] = useState({
    department_ID: '',
    department_Name: '',
    factory: '',
    factory_Name: '',
    branch_Name: '',
    zones: '',
    branch_ID: '',
    floor: '',
    lean: '',
    hide: false,
    department_Quit_Job: false,
    is_Direct: false,
    is_Indirect: false,
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      const matchedBranch = data.branch_Name ? branches.find(b => b.branch_Name === data.branch_Name) : null
      const finalBranchID = data.branch_ID || matchedBranch?.branch_ID || ''
      setFormData({
        department_ID: data.department_ID || '',
        department_Name: data.department_Name || '',
        factory: data.factory || '',
        factory_Name: data.factory_Name || '',
        branch_Name: data.branch_Name || '',
        zones: data.zones || '',
        branch_ID: finalBranchID,
        floor: data.floor != null ? String(data.floor) : '',
        lean: data.lean || '',
        hide: data.hide,
        department_Quit_Job: data.department_Quit_Job,
        is_Direct: data.is_Direct,
        is_Indirect: data.is_Indirect,
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const factoryOptions = factories.map((factory: string) => ({
    value: factory,
    label: factory,
  }))

  const branchOptions = branches.map((branch, index) => ({
    value: branch.branch_Name,
    label: branch.branch_Name,
    key: `${branch.branch_ID}-${index}`,
  }))

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.department_Name.trim()) errors.department_Name = 'Tên đơn vị không được bỏ trống'
    if (!formData.factory.trim()) errors.factory = 'Xưởng không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      const { branch_Name, factory_Name, ...submitData } = formData

      const payload = {
        ...submitData,
        floor: submitData.floor ? parseInt(String(submitData.floor)) : null
      }

      const response = await updateMutation.mutateAsync({
        id: data.department_ID,
        data: payload,
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật đơn vị thành công',
        variant: 'success',
      })
      onOpenChange(false)

      // Update cache with manual construction because API only returns success message
      onSuccess({
        ...data,
        ...payload,
        // Since we don't have factory_Name lookup here, and it's 1:1 with factory in the UI options
        // We update factory_Name to be same as factory code or keep it
        factory_Name: payload.factory || data.factory_Name,
        branch_Name: branch_Name
      } as Department)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật đơn vị thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>Sửa Đơn Vị</DialogTitle></VisuallyHidden>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">Sửa Đơn Vị</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Mã Đơn Vị</label>
            <input
              type="text"
              value={formData.department_ID}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border rounded bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Tên Đơn Vị <span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              value={formData.department_Name}
              onChange={(e) => {
                setFormData({ ...formData, department_Name: e.target.value })
                if (fieldErrors.department_Name) setFieldErrors({ ...fieldErrors, department_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded hover:border-blue-400 focus:outline-none focus:ring-1 ${fieldErrors.department_Name ? 'border-red-500 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300'
                }`}
            />
            {fieldErrors.department_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.department_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">Xưởng <span className="text-red-500">*</span></label>
            <Combobox
              options={factoryOptions}
              value={formData.factory}
              onValueChange={(value) => {
                setFormData({ ...formData, factory: value })
                if (fieldErrors.factory) setFieldErrors({ ...fieldErrors, factory: '' })
              }}
              placeholder="Chọn xưởng"
              compact
              className={`w-full ${fieldErrors.factory ? 'border-red-500' : ''}`}
            />
            {fieldErrors.factory && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.factory}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">Ngành</label>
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
              placeholder="Chọn ngành"
              compact
              allowCustom
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Khu</label>
              <input
                type="text"
                value={formData.zones}
                onChange={(e) => setFormData({ ...formData, zones: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded hover:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-300"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Tầng</label>
              <Combobox
                options={[
                  { value: '1', label: '1' },
                  { value: '2', label: '2' },
                  { value: '3', label: '3' },
                  { value: '4', label: '4' },
                ]}
                value={formData.floor ? String(formData.floor) : ''}
                onValueChange={(value) => setFormData({ ...formData, floor: value })}
                placeholder="Chọn Tầng"
                compact
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Lean</label>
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
                  id="edit_hide"
                  checked={formData.hide}
                  onCheckedChange={(checked) => setFormData({ ...formData, hide: !!checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="edit_hide" className="text-xs text-gray-700 cursor-pointer select-none">Ẩn đơn vị</label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="edit_quit"
                  checked={formData.department_Quit_Job}
                  onCheckedChange={(checked) => setFormData({ ...formData, department_Quit_Job: !!checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="edit_quit" className="text-xs text-gray-700 cursor-pointer select-none">Đơn vị nghỉ việc</label>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="edit_direct"
                  name="edit_type"
                  checked={formData.is_Direct}
                  onChange={() => setFormData({ ...formData, is_Direct: true, is_Indirect: false })}
                  className="w-4 h-4 cursor-pointer text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="edit_direct" className="text-xs text-gray-700 cursor-pointer select-none">Trực tiếp</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="edit_indirect"
                  name="edit_type"
                  checked={formData.is_Indirect}
                  onChange={() => setFormData({ ...formData, is_Direct: false, is_Indirect: true })}
                  className="w-4 h-4 cursor-pointer text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="edit_indirect" className="text-xs text-gray-700 cursor-pointer select-none">Gián tiếp</label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
