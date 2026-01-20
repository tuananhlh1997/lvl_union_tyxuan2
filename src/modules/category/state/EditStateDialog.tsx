import React, { useState, useEffect, useRef } from 'react'
import { type State } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateState } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditStateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: State | null
}

export default function EditStateDialog({ open, onOpenChange, onSuccess, data }: EditStateDialogProps) {
  const { language, t } = useLanguage()
  const { toast } = useToast()
  const updateStateMutation = useUpdateState()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ state_ID: '', state_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const stateIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        state_ID: data.state_ID,
        state_Name: data.state_Name,
        remark: data.remark || '',
      })
      setFieldErrors({})
      updateStateMutation.reset()
      setTimeout(() => stateIdInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.state_ID.trim()) errors.state_ID = t.state.codeRequired
    if (!formData.state_Name.trim()) errors.state_Name = t.state.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updateStateMutation.mutateAsync({
        stateId: data.state_ID,
        data: {
          state_ID: formData.state_ID,
          state_Name: formData.state_Name,
          remark: formData.remark || null,
          user_serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: t.state.success,
        description: t.state.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.state.updateFailed
      toast({
        title: t.state.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.state.edit} {t.state.title}</DialogTitle>
          <DialogDescription className="sr-only">Edit state</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.state.code} <span className="text-red-500">*</span></label>
            <input
              ref={stateIdInputRef}
              type="text"
              placeholder={t.state.code}
              value={formData.state_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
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
          <Button size="sm" onClick={handleSubmit} disabled={updateStateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateStateMutation.isPending ? t.state.updating : t.state.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
