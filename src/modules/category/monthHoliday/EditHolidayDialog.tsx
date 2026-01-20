import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateHoliday } from './hooks'
import { type Holiday } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditHolidayDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: Holiday | null
  onSuccess: () => void
}

export default function EditHolidayDialog({ open, onOpenChange, data, onSuccess }: EditHolidayDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateHoliday()
  const [formData, setFormData] = useState({ holiday_Day: '', holiday_Name: '', remark: '', user_Serial_Key: 'admin' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (data && open) {
      setFormData({
        holiday_Day: data.holiday_Day.split('T')[0],
        holiday_Name: data.holiday_Name,
        remark: data.remark || '',
        user_Serial_Key: data.user_Serial_Key,
      })
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.holiday_Day) errors.holiday_Day = t.monthHoliday.nameRequired
    if (!formData.holiday_Name.trim()) errors.holiday_Name = t.monthHoliday.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!data || !validateForm()) return
    try {
      await updateMutation.mutateAsync({
        holidayDay: data.holiday_Day,
        data: {
          holiday_Day: new Date(formData.holiday_Day).toISOString(),
          holiday_Name: formData.holiday_Name,
          remark: formData.remark || null,
          user_Serial_Key: formData.user_Serial_Key,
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
        <DialogDescription className="sr-only">Edit holiday dialog</DialogDescription>
        <DialogHeader className="pb-2">
          <DialogTitle className="text-base font-bold">{t.monthHoliday.edit} {t.monthHoliday.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2.5">
          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.day}</label>
            <input
              type="date"
              value={formData.holiday_Day}
              disabled
              className="w-full px-2.5 py-2 border rounded text-sm bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.monthHoliday.name}<span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.holiday_Name}
              onChange={(e) => {
                setFormData({ ...formData, holiday_Name: e.target.value })
                if (fieldErrors.holiday_Name) setFieldErrors({ ...fieldErrors, holiday_Name: '' })
              }}
              className={`w-full px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                fieldErrors.holiday_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.holiday_Name && <p className="text-red-500 text-xs mt-1">{fieldErrors.holiday_Name}</p>}
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.remark}</label>
            <input
              type="text"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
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
