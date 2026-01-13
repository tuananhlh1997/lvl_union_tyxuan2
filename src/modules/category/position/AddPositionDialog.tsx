import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreatePosition } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddPositionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddPositionDialog({ open, onOpenChange, onSuccess }: AddPositionDialogProps) {
  const { toast } = useToast()
  const createPositionMutation = useCreatePosition()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ position_ID: '', position_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const positionIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ position_ID: '', position_Name: '', remark: '' })
      setFieldErrors({})
      createPositionMutation.reset()
      setTimeout(() => positionIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.position_ID.trim()) errors.position_ID = 'Mã chức vụ không được bỏ trống'
    if (!formData.position_Name.trim()) errors.position_Name = 'Tên chức vụ không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createPositionMutation.mutateAsync({
        position_ID: formData.position_ID,
        position_Name: formData.position_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      })
      toast({
        title: 'Thành công',
        description: 'Thêm chức vụ thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
      setFormData({ position_ID: '', position_Name: '', remark: '' })
      setFieldErrors({})
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm chức vụ thất bại'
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
          <DialogTitle className="text-base font-bold">Thêm Chức Vụ</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã Chức Vụ <span className="text-red-500">*</span></label>
            <input
              ref={positionIdInputRef}
              type="text"
              placeholder="Mã chức vụ"
              value={formData.position_ID}
              onChange={(e) => {
                setFormData({ ...formData, position_ID: e.target.value })
                if (fieldErrors.position_ID) setFieldErrors({ ...fieldErrors, position_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.position_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.position_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.position_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Chức Vụ <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên chức vụ"
              value={formData.position_Name}
              onChange={(e) => {
                setFormData({ ...formData, position_Name: e.target.value })
                if (fieldErrors.position_Name) setFieldErrors({ ...fieldErrors, position_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.position_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.position_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.position_Name}</p>}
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
          <Button size="sm" onClick={handleSubmit} disabled={createPositionMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createPositionMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
