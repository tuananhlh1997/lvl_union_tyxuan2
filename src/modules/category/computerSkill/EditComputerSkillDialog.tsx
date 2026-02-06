import React, { useState, useEffect, useRef } from 'react'
import { type ComputerSkill } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateComputerSkill } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditComputerSkillDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: ComputerSkill) => void
  data: ComputerSkill | null
}

export default function EditComputerSkillDialog({ open, onOpenChange, onSuccess, data }: EditComputerSkillDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateComputerSkillMutation = useUpdateComputerSkill()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ computer_Skill_ID: '', computer_Skill_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const computerSkillNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        computer_Skill_ID: data.computer_Skill_ID,
        computer_Skill_Name: data.computer_Skill_Name,
        remark: data.remark || '',
      })
      setFieldErrors({})
      updateComputerSkillMutation.reset()
      setTimeout(() => computerSkillNameInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.computer_Skill_ID.trim()) errors.computer_Skill_ID = t.computerSkill.codeRequired
    if (!formData.computer_Skill_Name.trim()) errors.computer_Skill_Name = t.computerSkill.nameRequired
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
        title: t.computerSkill.success,
        description: t.computerSkill.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      // Trả về item đã cập nhật để optimistic update
      onSuccess({
        computer_Skill_ID: formData.computer_Skill_ID,
        computer_Skill_Name: formData.computer_Skill_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.computerSkill.updateFailed
      if (errorMsg) {
        toast({
          title: t.computerSkill.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.computerSkill.update} {t.computerSkill.title}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.computerSkill.update} {t.computerSkill.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.computerSkill.code}</label>
              <input
                type="text"
                value={formData.computer_Skill_ID}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.computerSkill.name} <span className="text-red-500">*</span>
              </label>
              <input
                ref={computerSkillNameInputRef}
                type="text"
                placeholder={t.computerSkill.name}
                value={formData.computer_Skill_Name}
                onChange={(e) => {
                  setFormData({ ...formData, computer_Skill_Name: e.target.value })
                  if (fieldErrors.computer_Skill_Name) setFieldErrors({ ...fieldErrors, computer_Skill_Name: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.computer_Skill_Name
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.computer_Skill_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.computer_Skill_Name}</p>}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.computerSkill.remark}</label>
            <input
              type="text"
              placeholder={t.computerSkill.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-7 px-3 text-xs"
          >
            {t.computerSkill.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={updateComputerSkillMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {updateComputerSkillMutation.isPending ? t.computerSkill.updating : t.computerSkill.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
