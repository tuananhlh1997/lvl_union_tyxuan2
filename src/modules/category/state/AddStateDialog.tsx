import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateState } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddStateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddStateDialog({ open, onOpenChange, onSuccess }: AddStateDialogProps) {
  const { language, t } = useLanguage()
  const { toast } = useToast()
  const createStateMutation = useCreateState()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ state_ID: '', state_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const stateIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ state_ID: '', state_Name: '', remark: '' })
      setFieldErrors({})
      createStateMutation.reset()
      setTimeout(() => stateIdInputRef.current?.focus(), 0)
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
      await createStateMutation.mutateAsync({
        state_ID: formData.state_ID,
        state_Name: formData.state_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.state.success,
        description: t.state.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.state.addFailed
      toast({
        title: t.state.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.state.add} {t.state.title}</DialogTitle>
          <DialogDescription className="sr-only">Add new state</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.state.code} <span className="text-red-500">*</span></label>
            <input
              ref={stateIdInputRef}
              type="text"
              placeholder={t.state.code}
              value={formData.state_ID}
              onChange={(e) => {
                setFormData({ ...formData, state_ID: e.target.value })
                if (fieldErrors.state_ID) setFieldErrors({ ...fieldErrors, state_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.state_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.state_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.state_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.state.name} <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.state.name}
              value={formData.state_Name}
              onChange={(e) => {
                setFormData({ ...formData, state_Name: e.target.value })
                if (fieldErrors.state_Name) setFieldErrors({ ...fieldErrors, state_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.state_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.state_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.state_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.state.remark}</label>
            <input
              type="text"
              placeholder={t.state.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            {t.state.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createStateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createStateMutation.isPending ? t.state.adding : t.state.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
