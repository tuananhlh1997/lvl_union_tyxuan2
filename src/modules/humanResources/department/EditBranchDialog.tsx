import { useState, useEffect, useRef } from 'react'
import { type Branch } from './departmentApi'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateBranch } from './departmentHooks'

interface EditBranchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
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
      await updateMutation.mutateAsync({
        id: data.branch_ID,
        data: formData,
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật ngành thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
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
    <Dialog open={open}>
      <DialogContent className="max-w-sm p-2" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-sm font-bold">Sửa Ngành</DialogTitle>
        </DialogHeader>

        <div className="space-y-1">
          <div>
            <label className="text-xs font-medium block mb-0.5">Mã Ngành</label>
            <input
              type="text"
              value={formData.branch_ID}
              disabled
              className="w-full px-2 py-1 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Tên Ngành <span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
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
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-7 !text-xs !px-2">
            {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
