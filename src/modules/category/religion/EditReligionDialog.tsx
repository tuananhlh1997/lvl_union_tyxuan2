import React, { useState, useEffect, useRef } from 'react'
import { type Religion } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateReligion } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditReligionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Religion | null
}

export default function EditReligionDialog({ open, onOpenChange, onSuccess, data }: EditReligionDialogProps) {
  const { toast } = useToast()
  const updateReligionMutation = useUpdateReligion()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ religion_Serial_Key: '', religion_Name: '', isActive: true })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const religionIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        religion_Serial_Key: data.religion_Serial_Key,
        religion_Name: data.religion_Name,
        isActive: data.isActive,
      })
      setFieldErrors({})
      updateReligionMutation.reset()
      setTimeout(() => religionIdInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.religion_Serial_Key.trim()) errors.religion_Serial_Key = 'Mã tôn giáo không được bỏ trống'
    if (!formData.religion_Name.trim()) errors.religion_Name = 'Tên tôn giáo không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updateReligionMutation.mutateAsync({
        religionKey: data.religion_Serial_Key,
        data: {
          religion_Serial_Key: formData.religion_Serial_Key,
          religion_Name: formData.religion_Name,
          isActive: formData.isActive,
          user_Serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật tôn giáo thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật tôn giáo thất bại'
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
          <DialogTitle className="text-base font-bold">Sửa Tôn Giáo</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã Tôn Giáo <span className="text-red-500">*</span></label>
            <input
              ref={religionIdInputRef}
              type="text"
              placeholder="Mã tôn giáo"
              value={formData.religion_Serial_Key}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Tôn Giáo <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên tôn giáo"
              value={formData.religion_Name}
              onChange={(e) => {
                setFormData({ ...formData, religion_Name: e.target.value })
                if (fieldErrors.religion_Name) setFieldErrors({ ...fieldErrors, religion_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.religion_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.religion_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.religion_Name}</p>}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded"
            />
            <label className="text-xs text-gray-700">Hoạt động</label>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateReligionMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateReligionMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
