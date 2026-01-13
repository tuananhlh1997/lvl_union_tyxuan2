import { useState, useEffect } from 'react'
import { type CausesAccident } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateCausesAccident } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditCausesAccidentDialogProps {
  open: boolean
  data: CausesAccident | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditCausesAccidentDialog({ open, data, onOpenChange, onSuccess }: EditCausesAccidentDialogProps) {
  const { toast } = useToast()
  const updateMutation = useUpdateCausesAccident()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ causes_Accident_ID: '', type_Accident: '', type_Accident_Detail: '', causes_Accident_Name: '', type_Job: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open && data) {
      setFormData({
        causes_Accident_ID: data.causes_Accident_ID,
        type_Accident: data.type_Accident,
        type_Accident_Detail: data.type_Accident_Detail,
        causes_Accident_Name: data.causes_Accident_Name,
        type_Job: data.type_Job
      })
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.type_Accident) errors.type_Accident = 'Loại tai nạn không được bỏ trống'
    if (!formData.causes_Accident_Name) errors.causes_Accident_Name = 'Tên nguyên nhân không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await updateMutation.mutateAsync({ id: formData.causes_Accident_ID, data: { ...formData, user_ID: user?.user_ID || '' } })
      toast({ title: 'Thành công', description: 'Cập nhật loại tai nạn lao động thành công', variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật loại tai nạn lao động thất bại'
      toast({ title: 'Lỗi', description: errorMsg, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Sửa Loại Tai Nạn Lao Động</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã</label>
            <input
              type="text"
              value={formData.causes_Accident_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Nguyên Nhân <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên nguyên nhân"
              value={formData.causes_Accident_Name}
              onChange={(e) => { setFormData({ ...formData, causes_Accident_Name: e.target.value }); if (fieldErrors.causes_Accident_Name) setFieldErrors({ ...fieldErrors, causes_Accident_Name: '' }) }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.causes_Accident_Name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'}`}
            />
            {fieldErrors.causes_Accident_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.causes_Accident_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Loại Công Việc</label>
            <input
              type="text"
              placeholder="Loại công việc"
              value={formData.type_Job}
              onChange={(e) => setFormData({ ...formData, type_Job: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">Hủy</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
