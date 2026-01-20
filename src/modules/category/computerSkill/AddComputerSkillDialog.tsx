import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateComputerSkill } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddComputerSkillDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddComputerSkillDialog({ open, onOpenChange, onSuccess }: AddComputerSkillDialogProps) {
  const { language, t } = useLanguage()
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
      await createComputerSkillMutation.mutateAsync({
        computer_Skill_ID: formData.computer_Skill_ID,
        computer_Skill_Name: formData.computer_Skill_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.computerSkill.success,
        description: t.computerSkill.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.computerSkill.addFailed
      toast({
        title: t.computerSkill.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.computerSkill.add} {t.computerSkill.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.computerSkill.code} <span className="text-red-500">*</span></label>
            <input
              ref={computerSkillIdInputRef}
              type="text"
              placeholder={t.computerSkill.code}
              value={formData.computer_Skill_ID}
              onChange={(e) => {
                setFormData({ ...formData, computer_Skill_ID: e.target.value })
                if (fieldErrors.computer_Skill_ID) setFieldErrors({ ...fieldErrors, computer_Skill_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.computer_Skill_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.computer_Skill_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.computer_Skill_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.computerSkill.name} <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.computerSkill.name}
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
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.computerSkill.remark}</label>
            <input
              type="text"
              placeholder={t.computerSkill.remark}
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
            {t.computerSkill.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createComputerSkillMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createComputerSkillMutation.isPending ? t.computerSkill.adding : t.computerSkill.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
