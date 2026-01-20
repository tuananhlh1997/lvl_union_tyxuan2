import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateForeignLanguage } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddForeignLanguageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddForeignLanguageDialog({ open, onOpenChange, onSuccess }: AddForeignLanguageDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createForeignLanguageMutation = useCreateForeignLanguage()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ foreign_Language_ID: '', foreign_Language_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const foreignLanguageIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ foreign_Language_ID: '', foreign_Language_Name: '', remark: '' })
      setFieldErrors({})
      createForeignLanguageMutation.reset()
      setTimeout(() => foreignLanguageIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.foreign_Language_ID.trim()) errors.foreign_Language_ID = t.foreignLanguage.codeRequired
    if (!formData.foreign_Language_Name.trim()) errors.foreign_Language_Name = t.foreignLanguage.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createForeignLanguageMutation.mutateAsync({
        foreign_Language_ID: formData.foreign_Language_ID,
        foreign_Language_Name: formData.foreign_Language_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.foreignLanguage.success,
        description: t.foreignLanguage.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.foreignLanguage.addFailed)
      toast({
        title: t.foreignLanguage.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.foreignLanguage.add} {t.foreignLanguage.title}</DialogTitle>
          <DialogDescription className="sr-only">Add new foreign language</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.foreignLanguage.code} <span className="text-red-500">*</span></label>
            <input
              ref={foreignLanguageIdInputRef}
              type="text"
              placeholder={t.foreignLanguage.code}
              value={formData.foreign_Language_ID}
              onChange={(e) => {
                setFormData({ ...formData, foreign_Language_ID: e.target.value })
                if (fieldErrors.foreign_Language_ID) setFieldErrors({ ...fieldErrors, foreign_Language_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.foreign_Language_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.foreign_Language_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.foreign_Language_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.foreignLanguage.name} <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.foreignLanguage.name}
              value={formData.foreign_Language_Name}
              onChange={(e) => {
                setFormData({ ...formData, foreign_Language_Name: e.target.value })
                if (fieldErrors.foreign_Language_Name) setFieldErrors({ ...fieldErrors, foreign_Language_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.foreign_Language_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.foreign_Language_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.foreign_Language_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.foreignLanguage.remark}</label>
            <input
              type="text"
              placeholder={t.foreignLanguage.remark}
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
            {t.foreignLanguage.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createForeignLanguageMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createForeignLanguageMutation.isPending ? t.foreignLanguage.adding : t.foreignLanguage.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}