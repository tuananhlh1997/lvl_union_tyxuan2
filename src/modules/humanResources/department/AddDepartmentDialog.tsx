import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateDepartment, useFactories, useBranches } from './departmentHooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox } from '@/components/ui/combobox'

interface AddDepartmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddDepartmentDialog({ open, onOpenChange, onSuccess }: AddDepartmentDialogProps) {
  const { toast } = useToast()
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
    if (!formData.department_ID.trim()) errors.department_ID = 'Mã đơn vị không được bỏ trống'
    if (!formData.department_Name.trim()) errors.department_Name = 'Tên đơn vị không được bỏ trống'
    if (!formData.factory.trim()) errors.factory = 'Xưởng không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync(formData)
      toast({
        title: 'Thành công',
        description: 'Thêm đơn vị thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm đơn vị thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-3" onEscapeKeyDown={() => onOpenChange(false)} aria-describedby={undefined}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Thêm Đơn Vị</DialogTitle>
        </DialogHeader>

        <div className="space-y-1.5">
          <div>
            <label className="text-xs font-medium block mb-0.5">Mã Đơn Vị <span className="text-red-500">*</span></label>
            <input
              ref={idInputRef}
              type="text"
              value={formData.department_ID}
              onChange={(e) => {
                setFormData({ ...formData, department_ID: e.target.value })
                if (fieldErrors.department_ID) setFieldErrors({ ...fieldErrors, department_ID: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.department_ID ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.department_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.department_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Tên Đơn Vị <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.department_Name}
              onChange={(e) => {
                setFormData({ ...formData, department_Name: e.target.value })
                if (fieldErrors.department_Name) setFieldErrors({ ...fieldErrors, department_Name: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.department_Name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.department_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.department_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Xưởng <span className="text-red-500">*</span></label>
            <Combobox
              options={factoryOptions}
              value={formData.factory}
              onValueChange={(value) => {
                setFormData({ ...formData, factory: value })
                if (fieldErrors.factory) setFieldErrors({ ...fieldErrors, factory: '' })
              }}
              placeholder="Chọn xưởng"
              compact
            />
            {fieldErrors.factory && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.factory}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Ngành</label>
            <Combobox
              options={branchOptions}
              value={formData.branch_Name}
              onValueChange={(value) => {
                // Tìm branch_ID tương ứng với branch_Name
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
          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <label className="text-xs font-medium block mb-0.5">Khu</label>
              <input
                type="text"
                value={formData.zones}
                onChange={(e) => setFormData({ ...formData, zones: e.target.value })}
                className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-0.5">Tầng</label>
              <Combobox
                options={[
                  { value: '1', label: '1' },
                  { value: '2', label: '2' },
                  { value: '3', label: '3' },
                  { value: '4', label: '4' },
                ]}
                value={formData.floor}
                onValueChange={(value) => setFormData({ ...formData, floor: value })}
                placeholder="Chọn Tầng"
                compact
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-0.5">Lean</label>
              <input
                type="text"
                value={formData.lean}
                onChange={(e) => setFormData({ ...formData, lean: e.target.value })}
                className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center gap-1.5">
              <Checkbox
                checked={formData.hide}
                onCheckedChange={(checked) => setFormData({ ...formData, hide: !!checked })}
              />
              <label className="text-xs font-medium">Ẩn</label>
            </div>
            <div className="flex items-center gap-1.5">
              <Checkbox
                checked={formData.department_Quit_Job}
                onCheckedChange={(checked) => setFormData({ ...formData, department_Quit_Job: !!checked })}
              />
              <label className="text-xs font-medium">Nghỉ việc</label>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="radio"
                id="add_direct"
                name="add_type"
                checked={formData.is_Direct}
                onChange={() => setFormData({ ...formData, is_Direct: true, is_Indirect: false })}
                className="w-4 h-4 cursor-pointer focus:outline-none focus:ring-0"
              />
              <label htmlFor="add_direct" className="text-xs font-medium cursor-pointer">Trực tiếp</label>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="radio"
                id="add_indirect"
                name="add_type"
                checked={formData.is_Indirect}
                onChange={() => setFormData({ ...formData, is_Direct: false, is_Indirect: true })}
                className="w-4 h-4 cursor-pointer focus:outline-none focus:ring-0"
              />
              <label htmlFor="add_indirect" className="text-xs font-medium cursor-pointer">Gián tiếp</label>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
