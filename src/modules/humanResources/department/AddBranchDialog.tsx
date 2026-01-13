import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateBranch } from './departmentHooks'

interface AddBranchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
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
      await createMutation.mutateAsync(formData)
      toast({
        title: 'Thành công',
        description: 'Thêm ngành thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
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
    <Dialog open={open}>
      <DialogContent className="max-w-sm p-2" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-sm font-bold">Thêm Ngành</DialogTitle>
        </DialogHeader>

        <div className="space-y-1">
          <div>
            <label className="text-xs font-medium block mb-0.5">Mã Ngành <span className="text-red-500">*</span></label>
            <input
              ref={idInputRef}
              type="text"
              value={formData.branch_ID}
              onChange={(e) => {
                setFormData({ ...formData, branch_ID: e.target.value })
                if (fieldErrors.branch_ID) setFieldErrors({ ...fieldErrors, branch_ID: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.branch_ID ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.branch_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.branch_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Tên Ngành <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.branch_Name}
              onChange={(e) => {
                setFormData({ ...formData, branch_Name: e.target.value })
                if (fieldErrors.branch_Name) setFieldErrors({ ...fieldErrors, branch_Name: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.branch_Name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.branch_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.branch_Name}</p>}
          </div>
        </div>

        <DialogFooter className="gap-1.5 pt-1.5">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-7 !text-xs !px-2">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-7 !text-xs !px-2">
            {createMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
