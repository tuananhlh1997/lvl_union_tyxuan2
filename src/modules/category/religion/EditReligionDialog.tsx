import { useState, useRef, useEffect } from 'react'
import { type Religion } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateReligion } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditReligionDialogProps {
  open: boolean
  data: Religion | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Religion) => void
}

export default function EditReligionDialog({ open, data, onOpenChange, onSuccess }: EditReligionDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateReligion()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ religion_Serial_Key: '', religion_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        religion_Serial_Key: data.religion_Serial_Key,
        religion_Name: data.religion_Name
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.religion_Name.trim()) errors.religion_Name = t.religion.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const updatedData = {
        religion_Serial_Key: formData.religion_Serial_Key,
        religion_Name: formData.religion_Name,
        user_Serial_Key: user?.user_ID || '',
      }

      await updateMutation.mutateAsync({
        religionKey: formData.religion_Serial_Key,
        data: updatedData
      })

      toast({ title: t.religion.success, description: t.religion.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...updatedData,
        isActive: data?.isActive,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.religion.updateFailed
      if (errorMsg) {
        toast({ title: t.religion.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.religion.edit} {t.religion.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.religion.edit} {t.religion.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.religion.code}</label>
            <input
              type="text"
              value={formData.religion_Serial_Key}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.religion.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.religion.name}
              value={formData.religion_Name}
              onChange={(e) => {
                setFormData({ ...formData, religion_Name: e.target.value })
                if (fieldErrors.religion_Name) setFieldErrors({ ...fieldErrors, religion_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.religion_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.religion_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.religion_Name}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.religion.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.religion.updating : t.religion.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
