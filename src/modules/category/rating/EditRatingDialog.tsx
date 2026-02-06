import { useState, useRef, useEffect } from 'react'
import { type Rating } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateRating } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditRatingDialogProps {
  open: boolean
  data: Rating | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Rating) => void
}

export default function EditRatingDialog({ open, data, onOpenChange, onSuccess }: EditRatingDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateRating()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ rating_ID: '', rating_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        rating_ID: data.rating_ID,
        rating_Name: data.rating_Name
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.rating_Name.trim()) errors.rating_Name = t.rating.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const updatedData = {
        rating_ID: formData.rating_ID, // Include ID even if unchanged
        rating_Name: formData.rating_Name,
        user_Serial_Key: user?.user_ID || '',
        rating_Serial_Key: data?.rating_Serial_Key || '', // Ensure keys are present if needed by backend model
      }

      const pk = data?.rating_Serial_Key || data?.rating_ID || ''

      await updateMutation.mutateAsync({
        ratingId: pk,
        data: updatedData
      })

      toast({ title: t.rating.success, description: t.rating.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...data!,
        ...updatedData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.rating.updateFailed
      if (errorMsg) {
        toast({ title: t.rating.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.rating.edit} {t.rating.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.rating.edit} {t.rating.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.rating.code}</label>
            <input
              type="text"
              value={formData.rating_ID}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.rating.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.rating.name}
              value={formData.rating_Name}
              onChange={(e) => {
                setFormData({ ...formData, rating_Name: e.target.value })
                if (fieldErrors.rating_Name) setFieldErrors({ ...fieldErrors, rating_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.rating_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.rating_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.rating_Name}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.rating.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.rating.updating : t.rating.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
