import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateRatingMoney } from './hooks'
import { useRatings } from '@/modules/category/rating/hooks'
import { usePositions } from '@/modules/category/position/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'
import { Combobox } from '@/components/ui/combobox'
import { type RatingMoney } from './api'

interface AddRatingMoneyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: RatingMoney) => void
}

export default function AddRatingMoneyDialog({ open, onOpenChange, onSuccess }: AddRatingMoneyDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateRatingMoney()
  const { data: ratings = [] } = useRatings()
  const { data: positions = [] } = usePositions()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ rating_ID: '', position_ID: '', rating_Money: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open) {
      setFormData({ rating_ID: '', position_ID: '', rating_Money: '' })
      setFieldErrors({})
      createMutation.reset()
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.rating_ID) errors.rating_ID = t.rating.nameRequired
    if (!formData.position_ID) errors.position_ID = t.position.nameRequired
    if (!formData.rating_Money) errors.rating_Money = t.ratingMoney.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    const selectedRating = ratings.find((r: any) => r.rating_ID === formData.rating_ID)
    if (!selectedRating) return

    try {
      const newItem = {
        position_ID: formData.position_ID,
        rating_Serial_Key: selectedRating.rating_Serial_Key,
        rating_Money: parseFloat(formData.rating_Money),
        user_Serial_Key: user?.user_ID || '',
      }
      await createMutation.mutateAsync(newItem)

      toast({ title: t.ratingMoney.success, description: t.ratingMoney.addSuccess, variant: 'success' })
      onOpenChange(false)

      onSuccess({
        ...newItem,
        rating_ID: formData.rating_ID,
        application_Date: new Date().toISOString(),
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.ratingMoney.addFailed
      if (errorMsg) {
        toast({ title: t.ratingMoney.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  const ratingOptions = ratings.map((r: any) => ({ value: r.rating_ID, label: `${r.rating_ID} - ${r.rating_Name}` }))
  const positionOptions = positions.map((p: any) => ({ value: p.position_ID, label: `${p.position_ID} - ${p.position_Name}` }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.ratingMoney.add} {t.ratingMoney.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.ratingMoney.add} {t.ratingMoney.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.rating.title}<span className="text-red-500">*</span></label>
            <Combobox
              options={ratingOptions}
              value={formData.rating_ID}
              onValueChange={(value) => {
                setFormData({ ...formData, rating_ID: value })
                if (fieldErrors.rating_ID) setFieldErrors({ ...fieldErrors, rating_ID: '' })
              }}
              placeholder={t.rating.title}
            />
            {fieldErrors.rating_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.rating_ID}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.position.title}<span className="text-red-500">*</span></label>
            <Combobox
              options={positionOptions}
              value={formData.position_ID}
              onValueChange={(value) => {
                setFormData({ ...formData, position_ID: value })
                if (fieldErrors.position_ID) setFieldErrors({ ...fieldErrors, position_ID: '' })
              }}
              placeholder={t.position.title}
            />
            {fieldErrors.position_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.position_ID}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.ratingMoney.name}<span className="text-red-500">*</span></label>
            <input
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
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.ratingMoney.adding : t.ratingMoney.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
