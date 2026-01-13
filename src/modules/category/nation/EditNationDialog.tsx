import React, { useState, useRef, useEffect } from 'react'
import { type Nation } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Combobox } from '@/components/ui/combobox'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateNation, useNations } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditNationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Nation | null
}

export default function EditNationDialog({ open, onOpenChange, onSuccess, data }: EditNationDialogProps) {
  const { toast } = useToast()
  const updateMutation = useUpdateNation()
  const { data: nations = [] } = useNations()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ nation_Serial_Key: '', nation_Name: '', state_Serial_Key: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nationIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        nation_Serial_Key: data.nation_Serial_Key,
        nation_Name: data.nation_Name,
        state_Serial_Key: data.state_Serial_Key,
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nationIdInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.nation_Serial_Key.trim()) errors.nation_Serial_Key = 'Mã dân tộc không được bỏ trống'
    if (!formData.nation_Name.trim()) errors.nation_Name = 'Tên dân tộc không được bỏ trống'
    if (!formData.state_Serial_Key) errors.state_Serial_Key = 'Quốc gia không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      const stateData = nations.find(n => n.state_Serial_Key === formData.state_Serial_Key)
      await updateMutation.mutateAsync({
        nationKey: data.nation_Serial_Key,
        data: {
          nation_Serial_Key: formData.nation_Serial_Key.trim(),
          nation_Name: formData.nation_Name.trim(),
          state_Serial_Key: formData.state_Serial_Key,
          state_Name: stateData?.state_Name || '',
          isActive: data.isActive,
          user_Serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật dân tộc thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật dân tộc thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Sửa Dân Tộc</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã Dân Tộc <span className="text-red-500">*</span></label>
            <input
              ref={nationIdInputRef}
              type="text"
              placeholder="Mã dân tộc"
              value={formData.nation_Serial_Key}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Dân Tộc <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên dân tộc"
              value={formData.nation_Name}
              onChange={(e) => {
                setFormData({ ...formData, nation_Name: e.target.value })
                if (fieldErrors.nation_Name) setFieldErrors({ ...fieldErrors, nation_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.nation_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.nation_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.nation_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Quốc Gia <span className="text-red-500">*</span></label>
            <Combobox
              options={Array.from(new Set(nations.map(n => n.state_Serial_Key))).map((key) => {
                const nationData = nations.find(n => n.state_Serial_Key === key)
                return { value: key, label: nationData?.state_Name || '' }
              })}
              value={formData.state_Serial_Key}
              onValueChange={(value) => {
                setFormData({ ...formData, state_Serial_Key: value })
                if (fieldErrors.state_Serial_Key) setFieldErrors({ ...fieldErrors, state_Serial_Key: '' })
              }}
              placeholder="Chọn quốc gia"
              compact={true}
            />
            {fieldErrors.state_Serial_Key && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.state_Serial_Key}</p>}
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
