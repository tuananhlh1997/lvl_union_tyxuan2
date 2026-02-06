import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateForeignLanguage } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'
import { type ForeignLanguage } from './api'

interface AddForeignLanguageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: ForeignLanguage) => void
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
      const newItem = {
        foreign_Language_ID: formData.foreign_Language_ID,
        foreign_Language_Name: formData.foreign_Language_Name,
        remark: formData.remark,
        user_serial_Key: user?.user_ID || '',
      }
      await createForeignLanguageMutation.mutateAsync(newItem)

      toast({
        title: t.foreignLanguage.success,
        description: t.foreignLanguage.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        modified_Date: new Date().toISOString(),
      })
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.foreignLanguage.addFailed)
      if (errorMsg) {
        toast({ title: t.foreignLanguage.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.foreignLanguage.add} {t.foreignLanguage.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.foreignLanguage.add} {t.foreignLanguage.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.foreignLanguage.code} <span className="text-red-500">*</span></label>
            <input
              ref={foreignLanguageIdInputRef}
              type="text"
              placeholder={t.foreignLanguage.code}
              value={formData.foreign_Language_ID}
              onChange={(e) => {
                setFormData({ ...formData, foreign_Language_ID: e.target.value })
                if (fieldErrors.foreign_Language_ID) setFieldErrors({ ...fieldErrors, foreign_Language_ID: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.foreign_Language_ID
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.foreign_Language_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.foreign_Language_ID}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.foreignLanguage.name} <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.foreignLanguage.name}
              value={formData.foreign_Language_Name}
              onChange={(e) => {
                setFormData({ ...formData, foreign_Language_Name: e.target.value })
                if (fieldErrors.foreign_Language_Name) setFieldErrors({ ...fieldErrors, foreign_Language_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.foreign_Language_Name
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.foreign_Language_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.foreign_Language_Name}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.foreignLanguage.remark}</label>
            <input
              type="text"
              placeholder={t.foreignLanguage.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">
            {t.foreignLanguage.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createForeignLanguageMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createForeignLanguageMutation.isPending ? t.foreignLanguage.adding : t.foreignLanguage.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}