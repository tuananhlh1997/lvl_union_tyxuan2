import { useState, useRef, useEffect } from 'react'
import { type Vacation } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateVacation } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditVacationDialogProps {
  open: boolean
  data: Vacation | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Vacation) => void
}

export default function EditVacationDialog({ open, data, onOpenChange, onSuccess }: EditVacationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateVacation()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({
    vacation_ID: '',
    vacation_Name: '',
    vacation_Name_CN: '',
    salary_Percent: 0,
    remark: ''
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        vacation_ID: data.vacation_ID,
        vacation_Name: data.vacation_Name,
        vacation_Name_CN: data.vacation_Name_CN || '',
        salary_Percent: data.salary_Percent,
        remark: data.remark || ''
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.vacation_Name.trim()) errors.vacation_Name = t.vacation.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const updatedData = {
        vacation_Name: formData.vacation_Name,
        vacation_Name_CN: formData.vacation_Name_CN || null,
        salary_Percent: formData.salary_Percent,
        remark: formData.remark,
        user_Serial_Key: user?.user_ID || '',
      }

      const pk = data?.vacation_Serial_Key || data?.vacation_ID || ''

      await updateMutation.mutateAsync({
        vacationId: pk,
        data: updatedData
      })

      toast({ title: t.vacation.success, description: t.vacation.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...data!,
        ...updatedData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.vacation.updateFailed
      if (errorMsg) {
        toast({ title: t.vacation.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.vacation.edit} {t.vacation.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.vacation.edit} {t.vacation.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.vacation.code}</label>
              <input
                type="text"
                value={formData.vacation_ID}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">% Lương</label>
              <input
                type="number"
                placeholder="% lương"
                value={formData.salary_Percent}
                onChange={(e) => setFormData({ ...formData, salary_Percent: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.vacation.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.vacation.name}
              value={formData.vacation_Name}
              onChange={(e) => {
                setFormData({ ...formData, vacation_Name: e.target.value })
                if (fieldErrors.vacation_Name) setFieldErrors({ ...fieldErrors, vacation_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.vacation_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.vacation_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.vacation_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">Tên Tiếng Trung</label>
            <input
              type="text"
              placeholder="Tên tiếng Trung"
              value={formData.vacation_Name_CN}
              onChange={(e) => setFormData({ ...formData, vacation_Name_CN: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.vacation.remark}</label>
            <input
              type="text"
              placeholder={t.vacation.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.vacation.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.vacation.updating : t.vacation.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
