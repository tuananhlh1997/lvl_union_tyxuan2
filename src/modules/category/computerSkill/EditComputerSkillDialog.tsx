import React, { useState, useEffect, useRef } from 'react'
import { type ComputerSkill } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateComputerSkill } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditComputerSkillDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: ComputerSkill | null
}

export default function EditComputerSkillDialog({ open, onOpenChange, onSuccess, data }: EditComputerSkillDialogProps) {
  const { toast } = useToast()
  const updateComputerSkillMutation = useUpdateComputerSkill()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ computer_Skill_ID: '', computer_Skill_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const computerSkillIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        computer_Skill_ID: data.computer_Skill_ID,
        computer_Skill_Name: data.computer_Skill_Name,
        remark: data.remark || '',
      })
      setFieldErrors({})
      updateComputerSkillMutation.reset()
      setTimeout(() => computerSkillIdInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.computer_Skill_ID.trim()) errors.computer_Skill_ID = 'Mã kỹ năng tin học không được bỏ trống'
    if (!formData.computer_Skill_Name.trim()) errors.computer_Skill_Name = 'Tên kỹ năng tin học không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updateComputerSkillMutation.mutateAsync({
        computerSkillId: data.computer_Skill_ID,
        data: {
          computer_Skill_ID: formData.computer_Skill_ID,
          computer_Skill_Name: formData.computer_Skill_Name,
          remark: formData.remark || null,
          user_serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật kỹ năng tin học thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật kỹ năng tin học thất bại'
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
          <DialogTitle className="text-base font-bold">Sửa Kỹ Năng Tin Học</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã Kỹ Năng <span className="text-red-500">*</span></label>
            <input
              ref={computerSkillIdInputRef}
              type="text"
              placeholder="Mã kỹ năng tin học"
              value={formData.computer_Skill_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Kỹ Năng <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên kỹ năng tin học"
              value={formData.computer_Skill_Name}
              onChange={(e) => {
                setFormData({ ...formData, computer_Skill_Name: e.target.value })
                if (fieldErrors.computer_Skill_Name) setFieldErrors({ ...fieldErrors, computer_Skill_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.computer_Skill_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.computer_Skill_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.computer_Skill_Name}</p>}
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
          <Button size="sm" onClick={handleSubmit} disabled={updateComputerSkillMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateComputerSkillMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
