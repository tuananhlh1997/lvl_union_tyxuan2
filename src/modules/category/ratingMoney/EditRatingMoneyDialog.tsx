import { useState, useEffect } from 'react'
import { type RatingMoney } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateRatingMoney } from './hooks'
import { useRatings } from '@/modules/category/rating/hooks'
import { usePositions } from '@/modules/category/position/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'
import { Combobox } from '@/components/ui/combobox'

interface EditRatingMoneyDialogProps {
  open: boolean
  data: RatingMoney | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditRatingMoneyDialog({ open, data, onOpenChange, onSuccess }: EditRatingMoneyDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const updateRatingMoneyMutation = useUpdateRatingMoney()
  const { data: ratings = [] } = useRatings()
  const { data: positions = [] } = usePositions()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ rating_Serial_Key: '', rating_ID: '', position_ID: '', rating_Money: '', application_Date: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open && data) {
      setFormData({ 
        rating_Serial_Key: data.rating_Serial_Key,
        rating_ID: data.rating_ID,
        position_ID: data.position_ID,
        rating_Money: data.rating_Money.toString(),
        application_Date: data.application_Date.split('T')[0]
      })
      setFieldErrors({})
      updateRatingMoneyMutation.reset()
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.rating_Money) errors.rating_Money = t.ratingMoney.nameRequired
    if (!formData.application_Date) errors.application_Date = t.ratingMoney.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await updateRatingMoneyMutation.mutateAsync({
        positionId: formData.position_ID,
        ratingSerialKey: formData.rating_Serial_Key,
        data: {
          rating_Money: parseFloat(formData.rating_Money),
          user_Serial_Key: user?.user_ID || '',
        }
      })
      toast({
        title: t.ratingMoney.success,
        description: t.ratingMoney.updateSuccess,
        variant: 'success',
      })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.ratingMoney.updateFailed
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
        <DialogDescription className="sr-only">Edit rating money dialog</DialogDescription>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.ratingMoney.edit} {t.ratingMoney.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.rating.title}</label>
            <input
              type="text"
              value={formData.rating_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.position.title}</label>
            <input
              type="text"
              value={formData.position_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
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
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.ratingMoney.name} <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={formData.application_Date}
              onChange={(e) => {
                setFormData({ ...formData, application_Date: e.target.value })
                if (fieldErrors.application_Date) setFieldErrors({ ...fieldErrors, application_Date: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.application_Date 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.application_Date && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.application_Date}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            {t.ratingMoney.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateRatingMoneyMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateRatingMoneyMutation.isPending ? t.ratingMoney.updating : t.ratingMoney.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
