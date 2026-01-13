import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateVacation } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddVacationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddVacationDialog({ open, onOpenChange, onSuccess }: AddVacationDialogProps) {
  const { toast } = useToast()
  const createVacationMutation = useCreateVacation()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ vacation_ID: '', vacation_Name: '', vacation_Name_CN: '', salary_Percent: 0, remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const vacationIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ vacation_ID: '', vacation_Name: '', vacation_Name_CN: '', salary_Percent: 0, remark: '' })
      setFieldErrors({})
      createVacationMutation.reset()
      setTimeout(() => vacationIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.vacation_ID.trim()) errors.vacation_ID = 'ID loại phép không được bỏ trống'
    if (!formData.vacation_Name.trim()) errors.vacation_Name = 'Tên loại phép không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createVacationMutation.mutateAsync({
        vacation_Serial_Key: '',
        vacation_ID: formData.vacation_ID,
        vacation_Name: formData.vacation_Name,
        vacation_Name_CN: formData.vacation_Name_CN || null,
        salary_Percent: formData.salary_Percent,
        remark: formData.remark,
        user_Serial_Key: user?.user_ID || '',
      })
      toast({
        title: 'Thành công',
        description: 'Thêm loại phép thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm loại phép thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Thêm Loại Phép</DialogTitle>
          <DialogDescription className="sr-only">Thêm loại phép mới</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">ID Loại Phép <span className="text-red-500">*</span></label>
            <input
              ref={vacationIdInputRef}
              type="text"
              placeholder="ID loại phép"
              value={formData.vacation_ID}
              onChange={(e) => {
                setFormData({ ...formData, vacation_ID: e.target.value })
                if (fieldErrors.vacation_ID) setFieldErrors({ ...fieldErrors, vacation_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.vacation_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.vacation_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.vacation_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Loại Phép <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên loại phép"
              value={formData.vacation_Name}
              onChange={(e) => {
                setFormData({ ...formData, vacation_Name: e.target.value })
                if (fieldErrors.vacation_Name) setFieldErrors({ ...fieldErrors, vacation_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.vacation_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.vacation_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.vacation_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Tiếng Trung</label>
            <input
              type="text"
              placeholder="Tên tiếng Trung"
              value={formData.vacation_Name_CN}
              onChange={(e) => setFormData({ ...formData, vacation_Name_CN: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">% Lương</label>
            <input
              type="number"
              placeholder="% lương"
              value={formData.salary_Percent}
              onChange={(e) => setFormData({ ...formData, salary_Percent: Number(e.target.value) })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Ghi Chú</label>
            <input
              type="text"
              placeholder="Ghi chú"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createVacationMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createVacationMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
