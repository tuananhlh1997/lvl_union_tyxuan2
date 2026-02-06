import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateState } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type State } from './api'

interface AddStateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: State) => void
}

export default function AddStateDialog({ open, onOpenChange, onSuccess }: AddStateDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateState()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ state_ID: '', state_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const codeInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ state_ID: '', state_Name: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => codeInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.state_ID.trim()) errors.state_ID = t.state.codeRequired
    if (!formData.state_Name.trim()) errors.state_Name = t.state.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newItem = {
        state_ID: formData.state_ID,
        state_Name: formData.state_Name,
        user_serial_Key: user?.user_ID || '',
      }
      await createMutation.mutateAsync(newItem)

      toast({ title: t.state.success, description: t.state.addSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        state_Serial_Key: '', // Will be updated by refresh or just optimistic
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.state.addFailed
      if (errorMsg) {
        toast({ title: t.state.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.state.add} {t.state.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.state.add} {t.state.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.state.code}<span className="text-red-500">*</span></label>
            <input
              ref={codeInputRef}
              type="text"
              placeholder={t.state.code}
              value={formData.state_ID}
              onChange={(e) => {
                setFormData({ ...formData, state_ID: e.target.value })
                if (fieldErrors.state_ID) setFieldErrors({ ...fieldErrors, state_ID: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.state_ID ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.state_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.state_ID}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.state.name}<span className="text-red-500">*</span></label>
            <input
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
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.state.adding : t.state.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
