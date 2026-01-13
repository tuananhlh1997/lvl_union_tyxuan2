import React, { useState, useEffect, useRef } from 'react'
import { type ReasonDiscipline } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateReasonDiscipline } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditReasonDisciplineDialogProps {
  open: boolean
  reasonDiscipline: ReasonDiscipline | null
  onOpenChange: (open: boolean) => void
  isDark?: boolean
}

export default function EditReasonDisciplineDialog({ open, reasonDiscipline, onOpenChange, isDark = false }: EditReasonDisciplineDialogProps) {
  const { toast } = useToast()
  const updateMutation = useUpdateReasonDiscipline()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ reason_ID: '', reason_Name: '', remark: '', order_: 0 })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const reasonIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (reasonDiscipline && open) {
      setFormData({
        reason_ID: reasonDiscipline.reason_ID,
        reason_Name: reasonDiscipline.reason_Name,
        remark: reasonDiscipline.remark || '',
        order_: reasonDiscipline.order_,
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => reasonIdInputRef.current?.focus(), 0)
    }
  }, [reasonDiscipline, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.reason_ID.trim()) errors.reason_ID = 'Mã nguyên nhân không được bỏ trống'
    if (!formData.reason_Name.trim()) errors.reason_Name = 'Tên nguyên nhân không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !reasonDiscipline) return
    try {
      await updateMutation.mutateAsync({
        reason_ID: reasonDiscipline.reason_ID,
        data: {
          reason_ID: reasonDiscipline.reason_ID,
          reason_Name: formData.reason_Name,
          remark: formData.remark || null,
          order_: formData.order_,
        },
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật nguyên nhân kỷ luật thành công',
        variant: 'success',
      })
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật nguyên nhân kỷ luật thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!reasonDiscipline) return null

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)} style={isDark ? { backgroundColor: '#1f2937', borderColor: '#374151' } : {}}>
        <DialogHeader className="pb-1">
          <DialogTitle style={isDark ? { color: '#ffffff' } : {}} className="text-base font-bold transition-colors duration-300">Sửa Nguyên Nhân Kỷ Luật</DialogTitle>
          <DialogDescription className="sr-only">Sửa nguyên nhân kỷ luật</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Mã Nguyên Nhân <span className="text-red-500">*</span></label>
            <input
              ref={reasonIdInputRef}
              type="text"
              placeholder="Mã nguyên nhân"
              value={formData.reason_ID}
              disabled
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 bg-gray-100 cursor-not-allowed ${
                isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'
              }`}
            />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Tên Nguyên Nhân <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên nguyên nhân"
              value={formData.reason_Name}
              onChange={(e) => {
                setFormData({ ...formData, reason_Name: e.target.value })
                if (fieldErrors.reason_Name) setFieldErrors({ ...fieldErrors, reason_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.reason_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.reason_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.reason_Name}</p>}
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Thứ Tự</label>
            <input
              type="number"
              placeholder="Thứ tự"
              value={formData.order_}
              onChange={(e) => setFormData({ ...formData, order_: parseInt(e.target.value) || 0 })}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ghi Chú</label>
            <input
              type="text"
              placeholder="Ghi chú"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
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
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
