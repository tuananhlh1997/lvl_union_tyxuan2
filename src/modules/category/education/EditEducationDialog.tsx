import React, { useState, useEffect, useRef } from 'react'
import { type Education } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateEducation } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditEducationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Education | null
}

export default function EditEducationDialog({ open, onOpenChange, onSuccess, data }: EditEducationDialogProps) {
  const { toast } = useToast()
  const updateEducationMutation = useUpdateEducation()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ education_ID: '', education_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const educationIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        education_ID: data.education_ID,
        education_Name: data.education_Name,
        remark: data.remark || '',
      })
      setFieldErrors({})
      updateEducationMutation.reset()
      setTimeout(() => educationIdInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.education_ID.trim()) errors.education_ID = 'Mã học vấn không được bỏ trống'
    if (!formData.education_Name.trim()) errors.education_Name = 'Tên học vấn không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updateEducationMutation.mutateAsync({
        educationId: data.education_ID,
        data: {
          education_ID: formData.education_ID,
          education_Name: formData.education_Name,
          remark: formData.remark || null,
          user_serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật học vấn thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật học vấn thất bại'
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
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Sửa Học Vấn</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã Học Vấn <span className="text-red-500">*</span></label>
            <input
              ref={educationIdInputRef}
              type="text"
              placeholder="Mã học vấn"
              value={formData.education_ID}
              onChange={(e) => {
                setFormData({ ...formData, education_ID: e.target.value })
                if (fieldErrors.education_ID) setFieldErrors({ ...fieldErrors, education_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.education_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.education_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.education_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Học Vấn <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên học vấn"
              value={formData.education_Name}
              onChange={(e) => {
                setFormData({ ...formData, education_Name: e.target.value })
                if (fieldErrors.education_Name) setFieldErrors({ ...fieldErrors, education_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.education_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.education_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.education_Name}</p>}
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
          <Button size="sm" onClick={handleSubmit} disabled={updateEducationMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateEducationMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
