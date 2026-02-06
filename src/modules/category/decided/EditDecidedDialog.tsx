import { useState, useEffect, useRef } from 'react'
import { type Decided } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateDecided } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditDecidedDialogProps {
  open: boolean
  data: Decided | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: Decided) => void
}

export default function EditDecidedDialog({ open, data, onOpenChange, onSuccess }: EditDecidedDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateDecided()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ decided_Serial_Key: '', decided_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        decided_Serial_Key: data.decided_Serial_Key,
        decided_Name: data.decided_Name,
        remark: data.remark || ''
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.decided_Name.trim()) errors.decided_Name = t.decided.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const updatedData = {
        decided_Serial_Key: formData.decided_Serial_Key,
        decided_Name: formData.decided_Name,
        remark: formData.remark,
        user_Serial_Key: user?.user_ID || '',
      }

      await updateMutation.mutateAsync({
        id: formData.decided_Serial_Key,
        data: updatedData
      })

      toast({ title: t.decided.success, description: t.decided.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...updatedData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.decided.updateFailed
      if (errorMsg) {
        toast({ title: t.decided.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.decided.edit} {t.decided.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.decided.edit} {t.decided.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.decided.code}</label>
            <input
              type="text"
              value={formData.decided_Serial_Key}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.decided.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.decided.name}
              value={formData.decided_Name}
              onChange={(e) => {
                setFormData({ ...formData, decided_Name: e.target.value });
                if (fieldErrors.decided_Name) setFieldErrors({ ...fieldErrors, decided_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.decided_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.decided_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.decided_Name}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.decided.remark}</label>
            <input
              type="text"
              placeholder={t.decided.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.decided.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.decided.updating : t.decided.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
