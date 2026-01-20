import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateJob } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddJobDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddJobDialog({ open, onOpenChange, onSuccess }: AddJobDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createJobMutation = useCreateJob()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ job_Serial_Key: '', job_Name: '', remark: '', job_Toxic: false, job_status: true, indirect: false, job_Hide: false })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [radioValue, setRadioValue] = useState('direct')
  const jobIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ job_Serial_Key: '', job_Name: '', remark: '', job_Toxic: false, job_status: true, indirect: false, job_Hide: false })
      setRadioValue('direct')
      setFieldErrors({})
      createJobMutation.reset()
      setTimeout(() => jobIdInputRef.current?.focus(), 0)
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
      await createJobMutation.mutateAsync({
        job_Serial_Key: formData.job_Serial_Key,
        job_Name: formData.job_Name,
        remark: formData.remark || null,
        job_Toxic: formData.job_Toxic,
        job_status: formData.job_status,
        indirect: formData.indirect,
        job_Hide: formData.job_Hide,
        user_Serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.job.success,
        description: t.job.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
      setFormData({ job_Serial_Key: '', job_Name: '', remark: '', job_Toxic: false, job_status: true, indirect: false, job_Hide: false })
      setRadioValue('direct')
      setFieldErrors({})
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.job.addFailed)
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
          <DialogTitle className="text-base font-bold">{t.job.add} {t.job.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.job.code} <span className="text-red-500">*</span></label>
            <input
              ref={jobIdInputRef}
              type="text"
              placeholder={t.job.code}
              value={formData.job_Serial_Key}
              onChange={(e) => {
                setFormData({ ...formData, job_Serial_Key: e.target.value })
                if (fieldErrors.job_Serial_Key) setFieldErrors({ ...fieldErrors, job_Serial_Key: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.job_Serial_Key ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'}`}
            />
            {fieldErrors.job_Serial_Key && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.job_Serial_Key}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.job.name} <span className="text-red-500">*</span></label>
            <input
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
          <Button size="sm" onClick={handleSubmit} disabled={createJobMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createJobMutation.isPending ? t.job.adding : t.job.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
