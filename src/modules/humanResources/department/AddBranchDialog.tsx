import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateBranch } from './departmentHooks'
import { type Branch } from './departmentApi'

interface AddBranchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: Branch) => void
}

export default function AddBranchDialog({ open, onOpenChange, onSuccess }: AddBranchDialogProps) {
  const { toast } = useToast()
  const createMutation = useCreateBranch()
  const [formData, setFormData] = useState({
    branch_ID: '',
    branch_Name: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const idInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({
        branch_ID: '',
        branch_Name: '',
      })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => idInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.branch_ID.trim()) errors.branch_ID = 'Mã ngành không được bỏ trống'
    if (!formData.branch_Name.trim()) errors.branch_Name = 'Tên ngành không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const response = await createMutation.mutateAsync(formData)
      toast({
        title: 'Thành công',
        description: 'Thêm ngành thành công',
        variant: 'success',
      })
      onOpenChange(false)
      // Manual optimistic update
      onSuccess(formData as unknown as Branch)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm ngành thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>Thêm Ngành</DialogTitle></VisuallyHidden>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">Thêm Ngành</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Mã Ngành <span className="text-red-500">*</span></label>
            <input
              ref={idInputRef}
              type="text"
              value={formData.branch_ID}
              onChange={(e) => {
                setFormData({ ...formData, branch_ID: e.target.value })
                if (fieldErrors.branch_ID) setFieldErrors({ ...fieldErrors, branch_ID: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded hover:border-blue-400 focus:outline-none focus:ring-1 ${fieldErrors.branch_ID ? 'border-red-500 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300'
                }`}
            />
            {fieldErrors.branch_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.branch_ID}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Tên Ngành <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.branch_Name}
              onChange={(e) => {
                setFormData({ ...formData, branch_Name: e.target.value })
                if (fieldErrors.branch_Name) setFieldErrors({ ...fieldErrors, branch_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded hover:border-blue-400 focus:outline-none focus:ring-1 ${fieldErrors.branch_Name ? 'border-red-500 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300'
                }`}
            />
            {fieldErrors.branch_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.branch_Name}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
