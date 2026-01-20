import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateRatingMoney } from './hooks'
import { useRatings } from '@/modules/category/rating/hooks'
import { usePositions } from '@/modules/category/position/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'
import { Combobox } from '@/components/ui/combobox'

interface AddRatingMoneyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddRatingMoneyDialog({ open, onOpenChange, onSuccess }: AddRatingMoneyDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const createRatingMoneyMutation = useCreateRatingMoney()
  const { data: ratings = [] } = useRatings()
  const { data: positions = [] } = usePositions()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ rating_ID: '', position_ID: '', rating_Money: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open) {
      setFormData({ rating_ID: '', position_ID: '', rating_Money: '' })
      setFieldErrors({})
      createRatingMoneyMutation.reset()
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
    const selectedRating = ratings.find(r => r.rating_ID === formData.rating_ID)
    if (!selectedRating) return
    try {
      await createRatingMoneyMutation.mutateAsync({
        position_ID: formData.position_ID,
        rating_Serial_Key: selectedRating.rating_Serial_Key,
        rating_Money: parseFloat(formData.rating_Money),
        user_Serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.ratingMoney.success,
        description: t.ratingMoney.addSuccess,
        variant: 'success',
      })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.ratingMoney.addFailed
      toast({
        title: t.ratingMoney.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const ratingOptions = ratings.map(r => ({ value: r.rating_ID, label: `${r.rating_ID} - ${r.rating_Name}` }))
  const positionOptions = positions.map(p => ({ value: p.position_ID, label: `${p.position_ID} - ${p.position_Name}` }))

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogDescription className="sr-only">Add rating money dialog</DialogDescription>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.ratingMoney.add} {t.ratingMoney.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.rating.title} <span className="text-red-500">*</span></label>
            <Combobox
              options={ratingOptions}
              value={formData.rating_ID}
              onValueChange={(value) => {
                setFormData({ ...formData, rating_ID: value })
                if (fieldErrors.rating_ID) setFieldErrors({ ...fieldErrors, rating_ID: '' })
              }}
              placeholder={t.rating.title}
              compact
            />
            {fieldErrors.rating_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.rating_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.position.title} <span className="text-red-500">*</span></label>
            <Combobox
              options={positionOptions}
              value={formData.position_ID}
              onValueChange={(value) => {
                setFormData({ ...formData, position_ID: value })
                if (fieldErrors.position_ID) setFieldErrors({ ...fieldErrors, position_ID: '' })
              }}
              placeholder={t.position.title}
              compact
            />
            {fieldErrors.position_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.position_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.ratingMoney.name} <span className="text-red-500">*</span></label>
            <input
              type="number"
              placeholder={t.ratingMoney.name}
              value={formData.rating_Money}
              onChange={(e) => {
                setFormData({ ...formData, rating_Money: e.target.value })
                if (fieldErrors.rating_Money) setFieldErrors({ ...fieldErrors, rating_Money: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.rating_Money 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.rating_Money && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.rating_Money}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            {t.ratingMoney.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createRatingMoneyMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createRatingMoneyMutation.isPending ? t.ratingMoney.adding : t.ratingMoney.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
