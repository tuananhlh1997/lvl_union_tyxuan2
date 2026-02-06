import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateComputerSkill } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type ComputerSkill } from './api'

interface AddComputerSkillDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: ComputerSkill) => void
}

export default function AddComputerSkillDialog({ open, onOpenChange, onSuccess }: AddComputerSkillDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createComputerSkillMutation = useCreateComputerSkill()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ computer_Skill_ID: '', computer_Skill_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const computerSkillIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ computer_Skill_ID: '', computer_Skill_Name: '', remark: '' })
      setFieldErrors({})
      createComputerSkillMutation.reset()
      setTimeout(() => computerSkillIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.computer_Skill_ID.trim()) errors.computer_Skill_ID = t.computerSkill.codeRequired
    if (!formData.computer_Skill_Name.trim()) errors.computer_Skill_Name = t.computerSkill.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newData = {
        computer_Skill_ID: formData.computer_Skill_ID,
        computer_Skill_Name: formData.computer_Skill_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      }
      await createComputerSkillMutation.mutateAsync(newData)
      toast({
        title: t.computerSkill.success,
        description: t.computerSkill.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      // Trả về item mới để optimistic update
      onSuccess({
        computer_Skill_ID: formData.computer_Skill_ID,
        computer_Skill_Name: formData.computer_Skill_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.computerSkill.addFailed
      if (errorMsg) {
        toast({
          title: t.computerSkill.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.computerSkill.add} {t.computerSkill.title}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.computerSkill.add} {t.computerSkill.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.computerSkill.code} <span className="text-red-500">*</span>
              </label>
              <input
                ref={computerSkillIdInputRef}
                type="text"
                placeholder={t.computerSkill.code}
                value={formData.computer_Skill_ID}
                onChange={(e) => {
                  setFormData({ ...formData, computer_Skill_ID: e.target.value })
                  if (fieldErrors.computer_Skill_ID) setFieldErrors({ ...fieldErrors, computer_Skill_ID: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.computer_Skill_ID
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.computer_Skill_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.computer_Skill_ID}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.computerSkill.name} <span className="text-red-500">*</span>
              </label>
              <input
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
            disabled={createComputerSkillMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {createComputerSkillMutation.isPending ? t.computerSkill.adding : t.computerSkill.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
