import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useToast } from '@/components/ui/use-toast'
import { useCreateJob } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Job } from './api'

interface AddJobDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: Job) => void
}

export default function AddJobDialog({ open, onOpenChange, onSuccess }: AddJobDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateJob()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({
    job_Serial_Key: '',
    job_Name: '',
    remark: '',
    job_Toxic: false,
    job_status: true, // Default Direct ?
    indirect: false,
    job_Hide: false
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [radioValue, setRadioValue] = useState('direct')
  const codeInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({
        job_Serial_Key: '',
        job_Name: '',
        remark: '',
        job_Toxic: false,
        job_status: true,
        indirect: false,
        job_Hide: false
      })
      setRadioValue('direct')
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => codeInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.job_Serial_Key.trim()) errors.job_Serial_Key = t.job.codeRequired
    if (!formData.job_Name.trim()) errors.job_Name = t.job.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newItem = {
        job_Serial_Key: formData.job_Serial_Key,
        job_Name: formData.job_Name,
        remark: formData.remark,
        job_Toxic: formData.job_Toxic,
        job_status: radioValue === 'direct', // Mapping radio value
        indirect: radioValue === 'indirect',
        job_Hide: formData.job_Hide,
        user_Serial_Key: user?.user_ID || '',
      }
      await createMutation.mutateAsync(newItem)

      toast({ title: t.job.success, description: t.job.addSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.job.addFailed
      if (errorMsg) {
        toast({ title: t.job.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.job.add} {t.job.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.job.add} {t.job.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.job.code}<span className="text-red-500">*</span></label>
            <input
              ref={codeInputRef}
              type="text"
              placeholder={t.job.code}
              value={formData.job_Serial_Key}
              onChange={(e) => {
                setFormData({ ...formData, job_Serial_Key: e.target.value });
                if (fieldErrors.job_Serial_Key) setFieldErrors({ ...fieldErrors, job_Serial_Key: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.job_Serial_Key ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.job_Serial_Key && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.job_Serial_Key}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.job.name}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.job.name}
              value={formData.job_Name}
              onChange={(e) => {
                setFormData({ ...formData, job_Name: e.target.value });
                if (fieldErrors.job_Name) setFieldErrors({ ...fieldErrors, job_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.job_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.job_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.job_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.job.jobType}</label>
            <RadioGroup value={radioValue} onValueChange={setRadioValue} className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <RadioGroupItem value="direct" id="direct" className="w-4 h-4 text-blue-600" />
                <label htmlFor="direct" className="text-xs text-gray-700 cursor-pointer">{t.job.direct}</label>
              </div>
              <div className="flex items-center gap-1.5">
                <RadioGroupItem value="indirect" id="indirect" className="w-4 h-4 text-blue-600" />
                <label htmlFor="indirect" className="text-xs text-gray-700 cursor-pointer">{t.job.indirect}</label>
              </div>
            </RadioGroup>
          </div>

          <div className="flex gap-4 pt-1">
            <div className="flex items-center gap-1.5">
              <input
                type="checkbox"
                id="job_Toxic"
                checked={formData.job_Toxic}
                onChange={(e) => setFormData({ ...formData, job_Toxic: e.target.checked })}
                className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="job_Toxic" className="text-xs text-gray-700 cursor-pointer">{t.job.toxic}</label>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="checkbox"
                id="job_Hide"
                checked={formData.job_Hide}
                onChange={(e) => setFormData({ ...formData, job_Hide: e.target.checked })}
                className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="job_Hide" className="text-xs text-gray-700 cursor-pointer">{t.job.notUsed}</label>
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.job.remark}</label>
            <input
              type="text"
              placeholder={t.job.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.job.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.job.adding : t.job.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
