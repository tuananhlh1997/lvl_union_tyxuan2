import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateEducation } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddEducationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddEducationDialog({ open, onOpenChange, onSuccess }: AddEducationDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const createEducationMutation = useCreateEducation()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ education_ID: '', education_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const educationIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ education_ID: '', education_Name: '', remark: '' })
      setFieldErrors({})
      createEducationMutation.reset()
      setTimeout(() => educationIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.education_ID.trim()) errors.education_ID = t.education.codeRequired
    if (!formData.education_Name.trim()) errors.education_Name = t.education.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createEducationMutation.mutateAsync({
        education_ID: formData.education_ID,
        education_Name: formData.education_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.education.success,
        description: t.education.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.education.addFailed
      if (errorMsg) {
        toast({
          title: t.education.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.education.add} {t.education.educationName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.education.educationCode}<span className="text-red-500">*</span></label>
            <input
              ref={educationIdInputRef}
              type="text"
              placeholder={t.education.educationCode}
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
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.education.educationName}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.education.educationName}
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
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.education.remark}</label>
            <input
              type="text"
              placeholder={t.education.remark}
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
            {t.education.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createEducationMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createEducationMutation.isPending ? t.education.adding : t.education.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
