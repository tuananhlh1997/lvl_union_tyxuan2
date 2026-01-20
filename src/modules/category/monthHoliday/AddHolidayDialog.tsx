import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateHoliday } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddHolidayDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddHolidayDialog({ open, onOpenChange, onSuccess }: AddHolidayDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateHoliday()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ holiday_Day: '', holiday_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const holidayDayInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ holiday_Day: '', holiday_Name: '', remark: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => holidayDayInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.holiday_Day) errors.holiday_Day = t.monthHoliday.nameRequired
    if (!formData.holiday_Name.trim()) errors.holiday_Name = t.monthHoliday.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync({
        holiday_Day: new Date(formData.holiday_Day).toISOString(),
        holiday_Name: formData.holiday_Name,
        remark: formData.remark || null,
        user_Serial_Key: user?.user_ID || 'admin',
      })
      toast({
        title: t.monthHoliday.success,
        description: t.monthHoliday.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
      setFormData({ holiday_Day: '', holiday_Name: '', remark: '' })
      setFieldErrors({})
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.monthHoliday.addFailed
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
        <DialogDescription className="sr-only">Add holiday dialog</DialogDescription>
        <DialogHeader className="pb-2">
          <DialogTitle className="text-base font-bold">{t.monthHoliday.add} {t.monthHoliday.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2.5">
          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.day} <span className="text-red-500">*</span></label>
            <input
              ref={holidayDayInputRef}
              type="date"
              value={formData.holiday_Day}
              onChange={(e) => {
                setFormData({ ...formData, holiday_Day: e.target.value })
                if (fieldErrors.holiday_Day) setFieldErrors({ ...fieldErrors, holiday_Day: '' })
              }}
              className={`w-full px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                fieldErrors.holiday_Day 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.holiday_Day && <p className="text-red-500 text-xs mt-1">{fieldErrors.holiday_Day}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.monthHoliday.name}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.monthHoliday.name}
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
              placeholder={t.monthHoliday.remark}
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
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.monthHoliday.adding : t.monthHoliday.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
