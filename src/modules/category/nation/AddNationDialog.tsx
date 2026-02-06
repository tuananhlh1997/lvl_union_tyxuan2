import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Combobox } from '@/components/ui/combobox'
import { useToast } from '@/components/ui/use-toast'
import { useCreateNation } from './hooks'
import { useStates } from '@/modules/category/state/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'
import { type Nation } from './api'

interface AddNationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: Nation) => void
}

export default function AddNationDialog({ open, onOpenChange, onSuccess }: AddNationDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateNation()
  const { data: states = [] } = useStates()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ nation_Serial_Key: '', nation_Name: '', state_Serial_Key: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nationIdInputRef = useRef<HTMLInputElement>(null)

  // Map states for Combobox
  const stateOptions = states.map((s: any) => ({
    value: s.state_Serial_Key,
    label: s.state_Name
  }))

  useEffect(() => {
    if (open) {
      // Find default state 'Việt Nam'
      const vietnamState = states.find((s: any) => s.state_Name === 'Việt Nam')
      setFormData({
        nation_Serial_Key: '',
        nation_Name: '',
        state_Serial_Key: vietnamState?.state_Serial_Key || ''
      })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => nationIdInputRef.current?.focus(), 0)
    }
  }, [open, states])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.nation_Serial_Key.trim()) errors.nation_Serial_Key = t.nation.codeRequired
    if (!formData.nation_Name.trim()) errors.nation_Name = t.nation.nameRequired
    if (!formData.state_Serial_Key) errors.state_Serial_Key = t.nation.stateRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const selectedState = states.find((s: any) => s.state_Serial_Key === formData.state_Serial_Key)
      const newItem = {
        nation_Serial_Key: formData.nation_Serial_Key.trim(),
        nation_Name: formData.nation_Name.trim(),
        state_Serial_Key: formData.state_Serial_Key,
        state_Name: selectedState?.state_Name || '',
        isActive: true, // Default
        user_Serial_Key: user?.user_ID || '',
      }

      await createMutation.mutateAsync(newItem)

      toast({ title: t.nation.success, description: t.nation.addSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.nation.addFailed
      if (errorMsg) {
        toast({ title: t.nation.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.nation.add} {t.nation.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.nation.add} {t.nation.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.nation.code}<span className="text-red-500">*</span></label>
            <input
              ref={nationIdInputRef}
              type="text"
              placeholder={t.nation.code}
              value={formData.nation_Serial_Key}
              onChange={(e) => {
                setFormData({ ...formData, nation_Serial_Key: e.target.value })
                if (fieldErrors.nation_Serial_Key) setFieldErrors({ ...fieldErrors, nation_Serial_Key: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.nation_Serial_Key ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.nation_Serial_Key && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.nation_Serial_Key}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.nation.name}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.nation.name}
              value={formData.nation_Name}
              onChange={(e) => {
                setFormData({ ...formData, nation_Name: e.target.value })
                if (fieldErrors.nation_Name) setFieldErrors({ ...fieldErrors, nation_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.nation_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.nation_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.nation_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.nation.state} <span className="text-red-500">*</span></label>
            <Combobox
              options={stateOptions}
              value={formData.state_Serial_Key}
              onValueChange={(value) => {
                setFormData({ ...formData, state_Serial_Key: value })
                if (fieldErrors.state_Serial_Key) setFieldErrors({ ...fieldErrors, state_Serial_Key: '' })
              }}
              placeholder={t.nation.selectState}
              compact
            />
            {fieldErrors.state_Serial_Key && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.state_Serial_Key}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.nation.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.nation.adding : t.nation.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
