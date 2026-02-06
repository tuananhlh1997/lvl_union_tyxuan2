import { useState, useEffect, useRef } from 'react'
import { type Job } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateJob } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditJobDialogProps {
  open: boolean
  data: Job | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Job) => void
}

export default function EditJobDialog({ open, data, onOpenChange, onSuccess }: EditJobDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateJob()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({
    job_Serial_Key: '',
    job_Name: '',
    remark: '',
    job_Toxic: false,
    job_status: true,
    indirect: false,
    job_Hide: false
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [radioValue, setRadioValue] = useState('direct')
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      const isIndirect = data.indirect === true
      setRadioValue(isIndirect ? 'indirect' : 'direct')

      setFormData({
        job_Serial_Key: data.job_Serial_Key,
        job_Name: data.job_Name,
        remark: data.remark || '',
        job_Toxic: data.job_Toxic ?? false,
        job_status: data.job_status ?? true,
        indirect: data.indirect ?? false,
        job_Hide: data.job_Hide ?? false
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.job_Name.trim()) errors.job_Name = t.job.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const updatedData = {
        job_Serial_Key: formData.job_Serial_Key,
        job_Name: formData.job_Name,
        remark: formData.remark,
        job_Toxic: formData.job_Toxic,
        job_status: radioValue === 'direct',
        indirect: radioValue === 'indirect',
        job_Hide: formData.job_Hide,
        user_Serial_Key: user?.user_ID || '',
      }

      await updateMutation.mutateAsync({
        jobId: formData.job_Serial_Key,
        data: updatedData
      })

      toast({ title: t.job.success, description: t.job.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...updatedData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.job.updateFailed
      if (errorMsg) {
        toast({ title: t.job.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.job.edit} {t.job.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.job.edit} {t.job.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.job.code}</label>
            <input
              type="text"
              value={formData.job_Serial_Key}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.job.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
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
                <RadioGroupItem value="direct" id="edit-direct" className="w-4 h-4 text-blue-600" />
                <label htmlFor="edit-direct" className="text-xs text-gray-700 cursor-pointer">{t.job.direct}</label>
              </div>
              <div className="flex items-center gap-1.5">
                <RadioGroupItem value="indirect" id="edit-indirect" className="w-4 h-4 text-blue-600" />
                <label htmlFor="edit-indirect" className="text-xs text-gray-700 cursor-pointer">{t.job.indirect}</label>
              </div>
            </RadioGroup>
          </div>

          <div className="flex gap-4 pt-1">
            <div className="flex items-center gap-1.5">
              <input
                type="checkbox"
                id="edit_job_Toxic"
                checked={formData.job_Toxic}
                onChange={(e) => setFormData({ ...formData, job_Toxic: e.target.checked })}
                className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="edit_job_Toxic" className="text-xs text-gray-700 cursor-pointer">{t.job.toxic}</label>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="checkbox"
                id="edit_job_Hide"
                checked={formData.job_Hide}
                onChange={(e) => setFormData({ ...formData, job_Hide: e.target.checked })}
                className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="edit_job_Hide" className="text-xs text-gray-700 cursor-pointer">{t.job.notUsed}</label>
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
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.job.updating : t.job.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
