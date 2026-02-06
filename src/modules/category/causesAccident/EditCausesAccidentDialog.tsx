import { useState, useEffect, useRef } from 'react'
import { type CausesAccident } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateCausesAccident } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditCausesAccidentDialogProps {
  open: boolean
  data: CausesAccident | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: CausesAccident) => void
}

export default function EditCausesAccidentDialog({ open, data, onOpenChange, onSuccess }: EditCausesAccidentDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateCausesAccident()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ causes_Accident_ID: '', causes_Accident_Name: '', type_Job: '', type_Accident: '', type_Accident_Detail: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        causes_Accident_ID: data.causes_Accident_ID,
        causes_Accident_Name: data.causes_Accident_Name,
        type_Job: data.type_Job,
        type_Accident: data.type_Accident || '',
        type_Accident_Detail: data.type_Accident_Detail || '',
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.causes_Accident_Name.trim()) errors.causes_Accident_Name = t.causesAccident.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      const updateData = {
        causes_Accident_ID: formData.causes_Accident_ID,
        causes_Accident_Name: formData.causes_Accident_Name,
        type_Job: formData.type_Job,
        type_Accident: formData.type_Accident,
        type_Accident_Detail: formData.type_Accident_Detail,
        user_ID: user?.user_ID || '',
      }

      await updateMutation.mutateAsync({
        id: data.causes_Accident_ID,
        data: updateData,
      })

      toast({
        title: t.causesAccident.success,
        description: t.causesAccident.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess({
        ...updateData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.causesAccident.updateFailed
      if (errorMsg) {
        toast({
          title: t.causesAccident.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.causesAccident.update} {t.causesAccident.name}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.causesAccident.update} {t.causesAccident.name}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.code}</label>
            <input
              type="text"
              value={formData.causes_Accident_ID}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.causesAccident.namePlaceholder}
              value={formData.causes_Accident_Name}
              onChange={(e) => {
                setFormData({ ...formData, causes_Accident_Name: e.target.value })
                if (fieldErrors.causes_Accident_Name) setFieldErrors({ ...fieldErrors, causes_Accident_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.causes_Accident_Name
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.causes_Accident_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.causes_Accident_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.jobType}</label>
            <input
              type="text"
              placeholder={t.causesAccident.jobTypePlaceholder}
              value={formData.type_Job}
              onChange={(e) => setFormData({ ...formData, type_Job: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-7 px-3 text-xs"
          >
            {t.causesAccident.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={updateMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {updateMutation.isPending ? t.causesAccident.updating : t.causesAccident.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
