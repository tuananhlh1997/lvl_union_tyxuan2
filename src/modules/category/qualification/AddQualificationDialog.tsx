import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useAddQualification } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddQualificationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddQualificationDialog({ open, onOpenChange, onSuccess }: AddQualificationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const addMutation = useAddQualification()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ qualification_ID: '', qualification_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const qualificationIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ qualification_ID: '', qualification_Name: '', remark: '' })
      setFieldErrors({})
      addMutation.reset()
      setTimeout(() => qualificationIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.qualification_ID.trim()) errors.qualification_ID = t.qualification.codeRequired
    if (!formData.qualification_Name.trim()) errors.qualification_Name = t.qualification.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await addMutation.mutateAsync({
        qualification_ID: formData.qualification_ID,
        qualification_Name: formData.qualification_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.qualification.success,
        description: t.qualification.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.qualification.addFailed
      toast({
        title: t.qualification.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogDescription className="sr-only">Add qualification dialog</DialogDescription>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.qualification.add} {t.qualification.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.qualification.code}<span className="text-red-500">*</span></label>
            <input
              ref={qualificationIdInputRef}
              type="text"
              placeholder={t.qualification.code}
              value={formData.qualification_ID}
              onChange={(e) => {
                setFormData({ ...formData, qualification_ID: e.target.value })
                if (fieldErrors.qualification_ID) setFieldErrors({ ...fieldErrors, qualification_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.qualification_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.qualification_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.qualification_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.qualification.name}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.qualification.name}
              value={formData.qualification_Name}
              onChange={(e) => {
                setFormData({ ...formData, qualification_Name: e.target.value })
                if (fieldErrors.qualification_Name) setFieldErrors({ ...fieldErrors, qualification_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.qualification_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.qualification_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.qualification_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.qualification.remark}</label>
            <input
              type="text"
              placeholder={t.qualification.remark}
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
            {t.qualification.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={addMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {addMutation.isPending ? t.qualification.adding : t.qualification.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
