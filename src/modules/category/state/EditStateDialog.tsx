import { useState, useRef, useEffect } from 'react'
import { type State } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateState } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditStateDialogProps {
  open: boolean
  data: State | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: State) => void
}

export default function EditStateDialog({ open, data, onOpenChange, onSuccess }: EditStateDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateState()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ state_ID: '', state_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({
        state_ID: data.state_ID,
        state_Name: data.state_Name
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.state_Name.trim()) errors.state_Name = t.state.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const updatedData = {
        state_ID: formData.state_ID,
        state_Name: formData.state_Name,
        user_serial_Key: user?.user_ID || '',
      }

      // Use Serial Key for update if available, or fallback to ID (though API likely needs Serial Key or ID correctly mapped)
      // Assuming data.state_Serial_Key is the PK
      const pk = data?.state_Serial_Key || data?.state_ID || ''

      await updateMutation.mutateAsync({
        stateKey: pk,
        data: updatedData
      })

      toast({ title: t.state.success, description: t.state.updateSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...data!,
        ...updatedData,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.state.updateFailed
      if (errorMsg) {
        toast({ title: t.state.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.state.edit} {t.state.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.state.edit} {t.state.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.state.code}</label>
            <input
              type="text"
              value={formData.state_ID}
              disabled
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.state.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.state.name}
              value={formData.state_Name}
              onChange={(e) => {
                setFormData({ ...formData, state_Name: e.target.value })
                if (fieldErrors.state_Name) setFieldErrors({ ...fieldErrors, state_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.state_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.state_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.state_Name}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.state.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {updateMutation.isPending ? t.state.updating : t.state.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
