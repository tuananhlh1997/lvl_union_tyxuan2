import { useState, useEffect, useRef } from 'react'
import { type Branch } from './departmentApi'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateBranch } from './departmentHooks'

interface EditBranchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Branch) => void
  data: Branch | null
}

export default function EditBranchDialog({ open, onOpenChange, onSuccess, data }: EditBranchDialogProps) {
  const { toast } = useToast()
  const updateMutation = useUpdateBranch()
  const [formData, setFormData] = useState({
    branch_ID: '',
    branch_Name: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        branch_ID: data.branch_ID,
        branch_Name: data.branch_Name,
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.branch_Name.trim()) errors.branch_Name = 'Tên ngành không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      const response = await updateMutation.mutateAsync({
        id: data.branch_ID,
        data: formData,
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật ngành thành công',
        variant: 'success',
      })
      onOpenChange(false)
      // Manual optimistic update
      onSuccess({ ...data, ...formData })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật ngành thất bại'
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
      <DialogContent className="max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>Sửa Ngành</DialogTitle></VisuallyHidden>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">Sửa Ngành</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Mã Ngành</label>
            <input
              type="text"
              value={formData.branch_ID}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border rounded bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Tên Ngành <span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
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
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
