import { useState, useRef, useEffect } from 'react'
import { type Rating } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateRating } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditRatingDialogProps {
  open: boolean
  data: Rating | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditRatingDialog({ open, data, onOpenChange, onSuccess }: EditRatingDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const updateRatingMutation = useUpdateRating()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ rating_Serial_Key: '', rating_ID: '', rating_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const ratingNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({ 
        rating_Serial_Key: data.rating_Serial_Key, 
        rating_ID: data.rating_ID, 
        rating_Name: data.rating_Name 
      })
      setFieldErrors({})
      updateRatingMutation.reset()
      setTimeout(() => ratingNameInputRef.current?.focus(), 0)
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
      await updateRatingMutation.mutateAsync({
        id: formData.rating_ID,
        data: {
          rating_Serial_Key: formData.rating_Serial_Key,
          rating_ID: formData.rating_ID,
          rating_Name: formData.rating_Name,
          user_Serial_Key: user?.user_ID || '',
        }
      })
      toast({
        title: t.rating.success,
        description: t.rating.updateSuccess,
        variant: 'success',
      })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.rating.updateFailed
      toast({
        title: t.rating.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogDescription className="sr-only">Edit rating dialog</DialogDescription>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.rating.edit} {t.rating.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.rating.code}</label>
            <input
              type="text"
              value={formData.rating_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.rating.name}<span className="text-red-500">*</span></label>
            <input
              ref={ratingNameInputRef}
              type="text"
              placeholder={t.rating.name}
              value={formData.rating_Name}
              onChange={(e) => {
                setFormData({ ...formData, rating_Name: e.target.value })
                if (fieldErrors.rating_Name) setFieldErrors({ ...fieldErrors, rating_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.rating_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.rating_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.rating_Name}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            {t.rating.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateRatingMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateRatingMutation.isPending ? t.rating.updating : t.rating.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
