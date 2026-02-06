import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useAddQualification } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Qualification } from './api'

interface AddQualificationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: Qualification) => void
}

export default function AddQualificationDialog({ open, onOpenChange, onSuccess }: AddQualificationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useAddQualification()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ qualification_ID: '', qualification_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const codeInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ qualification_ID: '', qualification_Name: '', remark: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => codeInputRef.current?.focus(), 0)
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
      const newItem = {
        qualification_ID: formData.qualification_ID,
        qualification_Name: formData.qualification_Name,
        remark: formData.remark,
        user_serial_Key: user?.user_ID || '',
      }
      await createMutation.mutateAsync(newItem)

      toast({ title: t.qualification.success, description: t.qualification.addSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.qualification.addFailed
      if (errorMsg) {
        toast({ title: t.qualification.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.qualification.add} {t.qualification.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.qualification.add} {t.qualification.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.qualification.code}<span className="text-red-500">*</span></label>
            <input
              ref={codeInputRef}
              type="text"
              placeholder={t.qualification.code}
              value={formData.qualification_ID}
              onChange={(e) => {
                setFormData({ ...formData, qualification_ID: e.target.value })
                if (fieldErrors.qualification_ID) setFieldErrors({ ...fieldErrors, qualification_ID: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.qualification_ID ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.qualification_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.qualification_ID}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.qualification.name}<span className="text-red-500">*</span></label>
            <input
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
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.qualification.adding : t.qualification.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
