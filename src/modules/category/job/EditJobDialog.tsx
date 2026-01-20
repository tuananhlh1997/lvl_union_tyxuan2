import React, { useState, useEffect, useRef } from 'react'
import { type Job } from './api'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateJob } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditJobDialogProps {
  open: boolean
  data: Job | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditJobDialog({ open, data, onOpenChange, onSuccess }: EditJobDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateJobMutation = useUpdateJob()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ job_Serial_Key: '', job_Name: '', remark: '', job_Toxic: false, job_status: true, indirect: false, job_Hide: false })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [radioValue, setRadioValue] = useState('direct')
  const jobNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        job_Serial_Key: data.job_Serial_Key,
        job_Name: data.job_Name,
        remark: data.remark || '',
        job_Toxic: data.job_Toxic,
        job_status: data.job_status || true,
        indirect: data.indirect,
        job_Hide: data.job_Hide,
      })
      if (data.job_status) setRadioValue('direct')
      else if (data.indirect) setRadioValue('indirect')
      else setRadioValue('direct')
      setFieldErrors({})
      updateJobMutation.reset()
      setTimeout(() => jobNameInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.job_Name.trim()) errors.job_Name = t.job.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updateJobMutation.mutateAsync({
        jobId: data.job_Serial_Key,
        data: {
          job_Serial_Key: formData.job_Serial_Key,
          job_Name: formData.job_Name,
          remark: formData.remark || null,
          job_Toxic: formData.job_Toxic,
          job_status: formData.job_status,
          indirect: formData.indirect,
          job_Hide: formData.job_Hide,
          user_Serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: t.job.success,
        description: t.job.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.job.updateFailed)
      toast({
        title: t.job.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.job.edit} {t.job.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.job.code}</label>
            <input
              type="text"
              value={formData.job_Serial_Key}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.job.name} <span className="text-red-500">*</span></label>
            <input
              ref={jobNameInputRef}
              type="text"
              placeholder={t.job.name}
              value={formData.job_Name}
              onChange={(e) => {
                setFormData({ ...formData, job_Name: e.target.value })
                if (fieldErrors.job_Name) setFieldErrors({ ...fieldErrors, job_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.job_Name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'}`}
            />
            {fieldErrors.job_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.job_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.job.remark}</label>
            <input
              type="text"
              placeholder={t.job.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.job.jobType}</label>
            <RadioGroup value={radioValue} onValueChange={(value) => {
              setRadioValue(value)
              setFormData({
                ...formData,
                job_status: value === 'direct',
                indirect: value === 'indirect'
              })
            }}>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="direct" id="direct" />
                <label htmlFor="direct" className="text-xs font-medium text-gray-700">{t.job.direct}</label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="indirect" id="indirect" />
                <label htmlFor="indirect" className="text-xs font-medium text-gray-700">{t.job.indirect}</label>
              </div>
            </RadioGroup>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="job_Toxic" checked={formData.job_Toxic} onChange={(e) => setFormData({ ...formData, job_Toxic: e.target.checked })} className="w-4 h-4 rounded bg-white border-gray-300 border" />
            <label htmlFor="job_Toxic" className="text-xs font-medium text-gray-700">{t.job.toxic}</label>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="job_Hide" checked={formData.job_Hide} onChange={(e) => setFormData({ ...formData, job_Hide: e.target.checked })} className="w-4 h-4 rounded bg-white border-gray-300 border" />
            <label htmlFor="job_Hide" className="text-xs font-medium text-gray-700">{t.job.notUsed}</label>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            {t.job.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateJobMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateJobMutation.isPending ? t.job.updating : t.job.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
