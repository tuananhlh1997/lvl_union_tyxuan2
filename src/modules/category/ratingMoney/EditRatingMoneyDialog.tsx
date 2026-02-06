import { useState, useRef, useEffect } from 'react'
import { type RatingMoney } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateRatingMoney } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditRatingMoneyDialogProps {
  open: boolean
  data: RatingMoney | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: RatingMoney) => void
}

export default function EditRatingMoneyDialog({ open, data, onOpenChange, onSuccess }: EditRatingMoneyDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateRatingMoney()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ rating_Money: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const moneyInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        rating_Money: data.rating_Money.toString()
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => moneyInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.rating_Money) errors.rating_Money = t.ratingMoney.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      const updatedData = {
        rating_Money: parseFloat(formData.rating_Money),
        user_Serial_Key: user?.user_ID || '',
      }

      await updateMutation.mutateAsync({
        positionId: data.position_ID,
        ratingSerialKey: data.rating_Serial_Key,
        data: updatedData
      })

      toast({ title: t.ratingMoney.success, description: t.ratingMoney.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...data,
        ...updatedData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.ratingMoney.updateFailed
      if (errorMsg) {
        toast({ title: t.ratingMoney.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.ratingMoney.edit} {t.ratingMoney.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.ratingMoney.edit} {t.ratingMoney.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.rating.code}</label>
              <input
                type="text"
                value={data.rating_ID}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.position.code}</label>
              <input
                type="text"
                value={data.position_ID}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.ratingMoney.name}<span className="text-red-500">*</span></label>
            <input
              ref={moneyInputRef}
              type="number"
              placeholder={t.ratingMoney.name}
              value={formData.rating_Money}
              onChange={(e) => {
                setFormData({ ...formData, rating_Money: e.target.value })
                if (fieldErrors.rating_Money) setFieldErrors({ ...fieldErrors, rating_Money: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.rating_Money ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.rating_Money && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.rating_Money}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.ratingMoney.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.ratingMoney.updating : t.ratingMoney.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
