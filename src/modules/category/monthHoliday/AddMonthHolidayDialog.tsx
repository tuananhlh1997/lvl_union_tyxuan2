import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { Combobox } from '@/components/ui/combobox'
import { useCreateMonthHoliday, useCountWorkingDays } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { Lock, Unlock } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddMonthHolidayDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddMonthHolidayDialog({ open, onOpenChange, onSuccess }: AddMonthHolidayDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateMonthHoliday()
  const countWorkingDaysMutation = useCountWorkingDays()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ month_Year: '', from_Date: '', to_Date: '', number_Day: 0 })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isLocked, setIsLocked] = useState(true)

  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const month = String(i + 1).padStart(2, '0')
    const year = 2026
    return { value: `${month}-${year}`, label: `${month}/${year}` }
  })

  useEffect(() => {
    if (open) {
      setFormData({ month_Year: '', from_Date: '', to_Date: '', number_Day: 0 })
      setFieldErrors({})
      setIsLocked(true)
      createMutation.reset()
    }
  }, [open])

  useEffect(() => {
    const axiosResponse = countWorkingDaysMutation.data as any
    if (axiosResponse?.data?.data?.fromDate && axiosResponse?.data?.data?.toDate) {
      const fromDate = axiosResponse.data.data.fromDate.split('T')[0]
      const toDate = axiosResponse.data.data.toDate.split('T')[0]
      setFormData(prev => ({ ...prev, from_Date: fromDate, to_Date: toDate, number_Day: axiosResponse.data.data.workingDays }))
    }
  }, [countWorkingDaysMutation.data])

  const handleMonthYearChange = (value: string) => {
    setFormData({ ...formData, month_Year: value })
    if (fieldErrors.month_Year) setFieldErrors({ ...fieldErrors, month_Year: '' })
    if (value) {
      countWorkingDaysMutation.mutate(value)
    }
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.month_Year.trim()) errors.month_Year = t.monthHoliday.nameRequired
    if (!formData.from_Date) errors.from_Date = t.monthHoliday.nameRequired
    if (!formData.to_Date) errors.to_Date = t.monthHoliday.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync({
        month_Year: formData.month_Year,
        from_Date: new Date(formData.from_Date).toISOString(),
        to_Date: new Date(formData.to_Date).toISOString(),
        number_Day: formData.number_Day,
        number_Holiday: 0,
      } as any)
      toast({
        title: t.monthHoliday.success,
        description: t.monthHoliday.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
      setFormData({ month_Year: '', from_Date: '', to_Date: '', number_Day: 0 })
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
        <DialogDescription className="sr-only">Add month holiday dialog</DialogDescription>
        <DialogHeader className="pb-2">
          <DialogTitle className="text-base font-bold">{t.monthHoliday.add} {t.monthHoliday.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2.5">
          <div className="relative z-50">
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.monthYear} <span className="text-red-500">*</span></label>
            <select
              value={formData.month_Year}
              onChange={(e) => {
                handleMonthYearChange(e.target.value)
              }}
              className={`w-full px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                fieldErrors.month_Year
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            >
              <option value="">Chọn tháng/năm...</option>
              {monthOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {fieldErrors.month_Year && <p className="text-red-500 text-xs mt-1">{fieldErrors.month_Year}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-gray-700">{t.monthHoliday.fromDate} - {t.monthHoliday.toDate} <span className="text-red-500">*</span></label>
              <button
                onClick={() => setIsLocked(!isLocked)}
                className="p-1 rounded hover:bg-gray-100"
              >
                {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="date"
                value={formData.from_Date}
                onChange={(e) => {
                  setFormData({ ...formData, from_Date: e.target.value })
                  if (fieldErrors.from_Date) setFieldErrors({ ...fieldErrors, from_Date: '' })
                }}
                disabled={isLocked}
                className={`flex-1 px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                  fieldErrors.from_Date 
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-gray-400 disabled:bg-gray-100 disabled:opacity-50'
                }`}
              />
              <input
                type="date"
                value={formData.to_Date}
                onChange={(e) => {
                  setFormData({ ...formData, to_Date: e.target.value })
                  if (fieldErrors.to_Date) setFieldErrors({ ...fieldErrors, to_Date: '' })
                }}
                disabled={isLocked}
                className={`flex-1 px-2.5 py-2 border rounded text-sm focus:outline-none focus:ring-1 ${
                  fieldErrors.to_Date 
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-gray-400 disabled:bg-gray-100 disabled:opacity-50'
                }`}
              />
            </div>
            {(fieldErrors.from_Date || fieldErrors.to_Date) && <p className="text-red-500 text-xs mt-1">{fieldErrors.from_Date || fieldErrors.to_Date}</p>}
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">{t.monthHoliday.numberDay}</label>
            <div className="w-full px-2.5 py-2 border rounded text-sm bg-gray-50 border-gray-300 text-gray-700">
              {countWorkingDaysMutation.isPending ? t.monthHoliday.loading : formData.number_Day}
            </div>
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
