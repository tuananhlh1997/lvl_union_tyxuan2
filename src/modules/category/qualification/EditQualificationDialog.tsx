import { useState, useRef, useEffect } from 'react'
import { type Qualification } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateQualification } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditQualificationDialogProps {
  open: boolean
  data: Qualification | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Qualification) => void
}

export default function EditQualificationDialog({ open, data, onOpenChange, onSuccess }: EditQualificationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateQualification()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ qualification_ID: '', qualification_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        qualification_ID: data.qualification_ID,
        qualification_Name: data.qualification_Name,
        remark: data.remark || ''
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.qualification_Name.trim()) errors.qualification_Name = t.qualification.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const updatedData = {
        qualification_ID: formData.qualification_ID,
        qualification_Name: formData.qualification_Name,
        remark: formData.remark,
        user_serial_Key: user?.user_ID || '',
      }

      const pk = data?.qualification_ID || ''

      await updateMutation.mutateAsync({
        id: pk,
        data: updatedData
      })

      toast({ title: t.qualification.success, description: t.qualification.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...data!,
        ...updatedData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.qualification.updateFailed
      if (errorMsg) {
        toast({ title: t.qualification.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.qualification.edit} {t.qualification.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.qualification.edit} {t.qualification.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.qualification.code}</label>
            <input
              type="text"
              value={formData.qualification_ID}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.qualification.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.qualification.name}
              value={formData.qualification_Name}
              onChange={(e) => {
                setFormData({ ...formData, qualification_Name: e.target.value })
                if (fieldErrors.qualification_Name) setFieldErrors({ ...fieldErrors, qualification_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.qualification_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.qualification_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.qualification_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.qualification.remark}</label>
            <input
              type="text"
              placeholder={t.qualification.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.qualification.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.qualification.updating : t.qualification.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
