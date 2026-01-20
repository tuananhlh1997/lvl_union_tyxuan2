import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateMonthHoliday } from './hooks'
import { type MonthHoliday } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditMonthHolidayDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: MonthHoliday | null
  onSuccess: () => void
}

export default function EditMonthHolidayDialog({ open, onOpenChange, data, onSuccess }: EditMonthHolidayDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateMonthHoliday()
  const [formData, setFormData] = useState({ month_Year: '', from_Date: '', to_Date: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (data && open) {
      setFormData({
        month_Year: data.month_Year,
        from_Date: data.from_Date.split('T')[0],
        to_Date: data.to_Date.split('T')[0],
      })
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.month_Year.trim()) errors.month_Year = t.monthHoliday.nameRequired
    if (!formData.from_Date) errors.from_Date = t.monthHoliday.nameRequired
    if (!formData.to_Date) errors.to_Date = t.monthHoliday.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!data || !validateForm()) return
    try {
      await updateMutation.mutateAsync({
        monthYear: data.month_Year,
        data: {
          month_Year: formData.month_Year,
          from_Date: new Date(formData.from_Date).toISOString(),
          to_Date: new Date(formData.to_Date).toISOString(),
        },
      })
      toast({
        title: t.monthHoliday.success,
        description: t.monthHoliday.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.monthHoliday.updateFailed
      toast({
        title: t.monthHoliday.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-4">
        <DialogDescription className="sr-only">Edit month holiday dialog</DialogDescription>
        <DialogHeader className="pb-2">
          <DialogTitle className="text-base font-bold">{t.monthHoliday.edit} {t.monthHoliday.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2.5">
          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.monthYear} (MM-YYYY)</label>
            <input
              type="text"
              value={formData.month_Year}
              disabled
              className="w-full px-2.5 py-2 border rounded text-sm bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.fromDate} <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={formData.from_Date}
              onChange={(e) => {
                setFormData({ ...formData, from_Date: e.target.value })
                if (fieldErrors.from_Date) setFieldErrors({ ...fieldErrors, from_Date: '' })
              }}
              className={`w-full px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                fieldErrors.from_Date 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.from_Date && <p className="text-red-500 text-xs mt-1">{fieldErrors.from_Date}</p>}
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.toDate} <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={formData.to_Date}
              onChange={(e) => {
                setFormData({ ...formData, to_Date: e.target.value })
                if (fieldErrors.to_Date) setFieldErrors({ ...fieldErrors, to_Date: '' })
              }}
              className={`w-full px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                fieldErrors.to_Date 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.to_Date && <p className="text-red-500 text-xs mt-1">{fieldErrors.to_Date}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2 pt-4">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }}>
            {t.monthHoliday.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.monthHoliday.updating : t.monthHoliday.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
